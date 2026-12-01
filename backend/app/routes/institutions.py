from flask import Blueprint, request, jsonify, current_app
from app.extensions import db
from app.models import Institution, BloodInventory, VerificationStatus, Role
from app.utils import roles_required, is_valid_blood_group, is_valid_component, log_audit

institutions_bp = Blueprint('institutions', __name__, url_prefix='/api/v1')


@institutions_bp.route('/institutions', methods=['GET'])
def list_institutions():
    inst_type = request.args.get('type')
    district = request.args.get('district')
    status = request.args.get('verification_status', VerificationStatus.VERIFIED)

    query = Institution.query
    if status and status != 'ALL':
        query = query.filter_by(verification_status=status)
    if inst_type:
        query = query.filter_by(institution_type=inst_type)
    if district and district != 'ALL':
        query = query.filter_by(district=district)

    items = query.order_by(Institution.name.asc()).all()
    return jsonify({'institutions': [i.to_dict() for i in items]})


@institutions_bp.route('/institutions/<int:inst_id>', methods=['GET'])
def get_institution(inst_id):
    inst = db.session.get(Institution, inst_id)
    if not inst:
        return jsonify({'error': 'Institution not found.'}), 404
    return jsonify({'institution': inst.to_dict()})


@institutions_bp.route('/inventory', methods=['GET'])
@roles_required()
def get_inventory(user):
    stale_hours = current_app.config.get('STALE_INVENTORY_HOURS', 6)
    query = BloodInventory.query
    if user.role == Role.BLOOD_BANK and user.institution_id:
        query = query.filter_by(institution_id=user.institution_id)
    items = query.all()
    return jsonify({
        'inventory': [i.to_dict(hours_threshold=stale_hours) for i in items],
        'stale_threshold_hours': stale_hours,
    })


@institutions_bp.route('/inventory/update', methods=['POST'])
@roles_required(Role.BLOOD_BANK, Role.ADMIN)
def update_inventory(user):
    if user.role == Role.BLOOD_BANK and not user.institution_id:
        return jsonify({'error': 'User is not linked to a blood bank institution.'}), 403

    data = request.get_json() or {}
    component = data.get('component')
    blood_group = data.get('blood_group')
    available_units = data.get('available_units')
    reserved_units = data.get('reserved_units', 0)
    notes = (data.get('notes') or '').strip()

    if not is_valid_blood_group(blood_group):
        return jsonify({'error': 'Invalid blood group.'}), 400
    if not is_valid_component(component):
        return jsonify({'error': 'Invalid blood component.'}), 400

    try:
        avail = int(available_units)
        resv = int(reserved_units or 0)
        if avail < 0 or resv < 0:
            return jsonify({'error': 'Unit counts cannot be negative.'}), 400
    except (TypeError, ValueError):
        return jsonify({'error': 'Invalid unit count.'}), 400

    inst_id = user.institution_id or data.get('institution_id')
    item = BloodInventory.query.filter_by(
        institution_id=inst_id,
        component=component,
        blood_group=blood_group,
    ).first()

    if item:
        item.available_units = avail
        item.reserved_units = resv
        if notes:
            item.notes = notes
    else:
        item = BloodInventory(
            institution_id=inst_id,
            component=component,
            blood_group=blood_group,
            available_units=avail,
            reserved_units=resv,
            notes=notes,
        )
        db.session.add(item)

    db.session.commit()
    log_audit('INVENTORY_UPDATE', 'BLOOD_INVENTORY', actor=user, resource_id=item.id, details=f"{blood_group} {component}: {avail}u")
    return jsonify({'inventory_item': item.to_dict(current_app.config.get('STALE_INVENTORY_HOURS', 6))})
