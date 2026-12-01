from flask import Blueprint, request, jsonify, current_app
from app.extensions import db
from app.models import User, Institution, BloodRequest, AuditLog, Role, VerificationStatus
from app.utils import roles_required, log_audit

admin_bp = Blueprint('admin', __name__, url_prefix='/api/v1/admin')


@admin_bp.route('/overview', methods=['GET'])
@roles_required(Role.ADMIN)
def admin_overview(user):
    institutions = Institution.query.all()
    requests_list = BloodRequest.query.all()
    logs = AuditLog.query.order_by(AuditLog.timestamp.desc()).limit(100).all()
    return jsonify({
        'institutions': [i.to_dict() for i in institutions],
        'requests_count': len(requests_list),
        'audit_logs': [l.to_dict() for l in logs],
        'stale_threshold_hours': current_app.config.get('STALE_INVENTORY_HOURS', 6),
    })


@admin_bp.route('/users', methods=['GET'])
@roles_required(Role.ADMIN)
def list_users(user):
    users = User.query.order_by(User.created_at.desc()).all()
    return jsonify({'users': [u.to_dict() for u in users]})


@admin_bp.route('/institutions/<int:inst_id>/verify', methods=['POST'])
@roles_required(Role.ADMIN)
def verify_institution(user, inst_id):
    inst = db.session.get(Institution, inst_id)
    if not inst:
        return jsonify({'error': 'Institution not found.'}), 404

    data = request.get_json() or {}
    new_status = data.get('status')
    if new_status not in VerificationStatus.ALL:
        return jsonify({'error': f'Invalid status. Must be one of: {VerificationStatus.ALL}'}), 400

    inst.verification_status = new_status
    db.session.commit()
    log_audit('VERIFY_INSTITUTION', 'INSTITUTION', actor=user, resource_id=inst.id, details=f"Set to {new_status}")
    return jsonify({'institution': inst.to_dict()})


@admin_bp.route('/config/stale-threshold', methods=['POST'])
@roles_required(Role.ADMIN)
def update_stale_threshold(user):
    data = request.get_json() or {}
    try:
        hours = int(data.get('hours'))
        if hours < 1 or hours > 48:
            return jsonify({'error': 'Hours must be between 1 and 48.'}), 400
    except (TypeError, ValueError):
        return jsonify({'error': 'Invalid threshold hours.'}), 400

    current_app.config['STALE_INVENTORY_HOURS'] = hours
    log_audit('UPDATE_CONFIG', 'SYSTEM', actor=user, details=f"Stale threshold set to {hours}h")
    return jsonify({'stale_threshold_hours': hours})
