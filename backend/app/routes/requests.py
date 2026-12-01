import random
from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import (
    BloodRequest,
    BloodBankResponse,
    RequestEvent,
    Conversation,
    Institution,
    Notification,
    Role,
    VerificationStatus,
    RequestStatus,
    ResponseStatus,
)
from app.utils import roles_required, is_valid_blood_group, is_valid_component, log_audit

requests_bp = Blueprint('requests', __name__, url_prefix='/api/v1/requests')


def _user_can_view_request(user, blood_req: BloodRequest) -> bool:
    if user.role == Role.ADMIN:
        return True
    if blood_req.created_by_user_id == user.id:
        return True
    if user.role == Role.HOSPITAL and user.institution_id and blood_req.hospital_id == user.institution_id:
        return True
    if user.role == Role.BLOOD_BANK:
        if any(r.blood_bank_id == user.institution_id for r in blood_req.responses):
            return True
        if blood_req.status in (RequestStatus.PENDING, RequestStatus.ACTIVE, RequestStatus.PARTIALLY_RESPONDED, RequestStatus.CONFIRMED):
            return True
    return False


def _user_can_manage_request(user, blood_req: BloodRequest) -> bool:
    if user.role == Role.ADMIN:
        return True
    if blood_req.created_by_user_id == user.id:
        return True
    if user.role == Role.HOSPITAL and user.institution_id and blood_req.hospital_id == user.institution_id:
        return True
    return False


@requests_bp.route('', methods=['GET'])
@roles_required(Role.PUBLIC, Role.HOSPITAL, Role.BLOOD_BANK, Role.ADMIN)
def list_requests(user):
    query = BloodRequest.query
    status_filter = request.args.get('status')
    if status_filter:
        query = query.filter_by(status=status_filter)

    if user.role == Role.PUBLIC:
        query = query.filter_by(created_by_user_id=user.id)
    elif user.role == Role.HOSPITAL:
        if user.institution_id:
            query = query.filter(
                (BloodRequest.hospital_id == user.institution_id) |
                (BloodRequest.created_by_user_id == user.id)
            )
        else:
            query = query.filter_by(created_by_user_id=user.id)
    elif user.role == Role.BLOOD_BANK:
        all_reqs = query.order_by(BloodRequest.created_at.desc()).all()
        visible = [r for r in all_reqs if _user_can_view_request(user, r)]
        return jsonify({'requests': [r.to_dict() for r in visible]})

    items = query.order_by(BloodRequest.created_at.desc()).all()
    return jsonify({'requests': [r.to_dict() for r in items]})


@requests_bp.route('', methods=['POST'])
@roles_required(Role.PUBLIC, Role.HOSPITAL, Role.ADMIN)
def create_request(user):
    data = request.get_json() or {}
    blood_group = data.get('blood_group')
    component = data.get('component')
    quantity = data.get('quantity')
    urgency = (data.get('urgency') or 'high').strip()
    required_by = (data.get('required_by') or '').strip()
    patient_ref = (data.get('patient_ref') or '').strip()
    hospital_name = (data.get('hospital_name') or '').strip()
    hospital_location = (data.get('hospital_location') or 'Mumbai').strip()
    treating_department = (data.get('treating_department') or 'Emergency & Critical Care').strip()
    clinical_notes = (data.get('clinical_notes') or '').strip()
    contact_person = (data.get('contact_person') or user.name).strip()
    target_bank_ids = data.get('target_bank_ids') or []

    if not is_valid_blood_group(blood_group):
        return jsonify({'error': 'Invalid blood group.'}), 400
    if not is_valid_component(component):
        return jsonify({'error': 'Invalid blood component.'}), 400
    if not required_by or not patient_ref or len(patient_ref) < 3:
        return jsonify({'error': 'required_by and patient_ref (min 3 chars) are required.'}), 400

    try:
        qty = int(quantity)
        if qty < 1 or qty > 20:
            return jsonify({'error': 'Quantity must be between 1 and 20 units.'}), 400
    except (TypeError, ValueError):
        return jsonify({'error': 'Invalid quantity.'}), 400

    resolved_hospital_name = user.institution.name if user.institution else (hospital_name or 'Attending Hospital')
    resolved_hospital_id = user.institution_id

    ref_no = f"BL-{'HOSP' if user.role == Role.HOSPITAL else 'PUB'}-2026-{random.randint(1000, 9999)}"
    while BloodRequest.query.filter_by(reference_no=ref_no).first():
        ref_no = f"BL-{'HOSP' if user.role == Role.HOSPITAL else 'PUB'}-2026-{random.randint(1000, 9999)}"

    new_req = BloodRequest(
        reference_no=ref_no,
        created_by_user_id=user.id,
        created_by_role=user.role,
        hospital_id=resolved_hospital_id,
        hospital_name=resolved_hospital_name,
        hospital_location=hospital_location,
        treating_department=treating_department,
        patient_ref=patient_ref,
        blood_group=blood_group,
        component=component,
        quantity=qty,
        urgency=urgency,
        required_by=required_by,
        clinical_notes=clinical_notes,
        contact_person=contact_person,
        contact_phone_masked=user.phone_masked or '+91 98••••••••',
        status=RequestStatus.PENDING,
    )
    db.session.add(new_req)
    db.session.flush()

    # Create associated request-specific Conversation
    db.session.add(Conversation(request_id=new_req.id))

    # Route to verified blood banks
    bank_query = Institution.query.filter_by(
        institution_type='blood_bank',
        verification_status=VerificationStatus.VERIFIED
    )
    if target_bank_ids:
        bank_query = bank_query.filter(Institution.id.in_(target_bank_ids))
    eligible_banks = bank_query.all()

    for bank in eligible_banks:
        db.session.add(BloodBankResponse(
            request_id=new_req.id,
            blood_bank_id=bank.id,
            status=ResponseStatus.SENT,
        ))

    db.session.add(Notification(
        role_target=Role.BLOOD_BANK,
        request_id=new_req.id,
        notification_type='NEW_REQUEST',
        title=f"New Blood Request [{blood_group}]: {ref_no}",
        message=f"{resolved_hospital_name} requires {qty} unit(s) of {blood_group} {component} ({required_by}).",
    ))

    db.session.add(RequestEvent(
        request_id=new_req.id,
        event_type='REQUEST_CREATED',
        institution_name=resolved_hospital_name,
        actor_name=user.name,
        details=f"Created request {ref_no} for {qty} unit(s) of {blood_group} {component}. Dispatched to {len(eligible_banks)} verified blood centre(s)."
    ))

    db.session.commit()
    log_audit('CREATE_REQUEST', 'BLOOD_REQUEST', actor=user, resource_id=new_req.id, details=ref_no)

    return jsonify({
        'message': 'Blood request created and routed to verified blood centres.',
        'request': new_req.to_dict(),
        'dispatched_banks_count': len(eligible_banks),
    }), 201


@requests_bp.route('/<int:req_id>', methods=['GET'])
@roles_required(Role.PUBLIC, Role.HOSPITAL, Role.BLOOD_BANK, Role.ADMIN)
def get_request(user, req_id):
    blood_req = db.session.get(BloodRequest, req_id)
    if not blood_req:
        return jsonify({'error': 'Blood request not found.'}), 404
    if not _user_can_view_request(user, blood_req):
        return jsonify({'error': 'Access restricted for this blood request.'}), 403
    return jsonify({'request': blood_req.to_dict()})


@requests_bp.route('/<int:req_id>', methods=['PATCH'])
@roles_required(Role.PUBLIC, Role.HOSPITAL, Role.ADMIN)
def update_request(user, req_id):
    blood_req = db.session.get(BloodRequest, req_id)
    if not blood_req:
        return jsonify({'error': 'Blood request not found.'}), 404
    if not _user_can_manage_request(user, blood_req):
        return jsonify({'error': 'Unauthorized to modify this request.'}), 403

    data = request.get_json() or {}
    new_status = data.get('status')
    reason = (data.get('reason') or '').strip()

    if new_status:
        canonical = RequestStatus.COMPLETED if new_status == 'closed' else new_status
        if canonical not in (RequestStatus.COMPLETED, RequestStatus.CANCELLED):
            return jsonify({'error': 'Status can only be updated to completed or cancelled.'}), 400
        if blood_req.status in (RequestStatus.COMPLETED, RequestStatus.CANCELLED):
            return jsonify({'error': f'Request is already {blood_req.status}.'}), 400

        blood_req.status = canonical
        blood_req.closed_at = datetime.now(timezone.utc)
        if canonical == RequestStatus.CANCELLED:
            for resp in blood_req.responses:
                resp.status = ResponseStatus.CANCELLED

        db.session.add(RequestEvent(
            request_id=blood_req.id,
            event_type=f'STATUS_{canonical.upper()}',
            institution_name=blood_req.hospital_name,
            actor_name=user.name,
            details=reason or f'Request marked as {canonical}.'
        ))
        db.session.add(Notification(
            role_target=Role.BLOOD_BANK,
            request_id=blood_req.id,
            notification_type='STATUS_UPDATE',
            title=f"Request {canonical.title()}: {blood_req.reference_no}",
            message=f"{blood_req.hospital_name} marked request {blood_req.reference_no} as {canonical}.",
        ))

    if 'clinical_notes' in data:
        blood_req.clinical_notes = (data.get('clinical_notes') or '').strip()

    db.session.commit()
    log_audit('UPDATE_REQUEST', 'BLOOD_REQUEST', actor=user, resource_id=blood_req.id, details=f"Status: {blood_req.status}")
    return jsonify({'request': blood_req.to_dict()})


@requests_bp.route('/<int:req_id>/cancel', methods=['POST'])
@roles_required(Role.PUBLIC, Role.HOSPITAL, Role.ADMIN)
def cancel_request(user, req_id):
    blood_req = db.session.get(BloodRequest, req_id)
    if not blood_req:
        return jsonify({'error': 'Blood request not found.'}), 404
    if not _user_can_manage_request(user, blood_req):
        return jsonify({'error': 'Unauthorized to cancel this request.'}), 403
    if blood_req.status in (RequestStatus.COMPLETED, RequestStatus.CANCELLED):
        return jsonify({'error': f'Request is already {blood_req.status}.'}), 400

    data = request.get_json() or {}
    reason = (data.get('reason') or 'Cancelled by requester.').strip()

    blood_req.status = RequestStatus.CANCELLED
    blood_req.closed_at = datetime.now(timezone.utc)
    for resp in blood_req.responses:
        resp.status = ResponseStatus.CANCELLED

    db.session.add(RequestEvent(
        request_id=blood_req.id,
        event_type='STATUS_CANCELLED',
        institution_name=blood_req.hospital_name,
        actor_name=user.name,
        details=f'Request cancelled. Reason: {reason}'
    ))
    db.session.add(Notification(
        role_target=Role.BLOOD_BANK,
        request_id=blood_req.id,
        notification_type='STATUS_UPDATE',
        title=f"Request Cancelled: {blood_req.reference_no}",
        message=f"{blood_req.hospital_name} cancelled request {blood_req.reference_no}.",
    ))

    db.session.commit()
    log_audit('CANCEL_REQUEST', 'BLOOD_REQUEST', actor=user, resource_id=blood_req.id, details=reason)
    return jsonify({'message': 'Request cancelled.', 'request': blood_req.to_dict()})


@requests_bp.route('/<int:req_id>/responses', methods=['GET'])
@roles_required(Role.PUBLIC, Role.HOSPITAL, Role.BLOOD_BANK, Role.ADMIN)
def get_request_responses(user, req_id):
    blood_req = db.session.get(BloodRequest, req_id)
    if not blood_req:
        return jsonify({'error': 'Blood request not found.'}), 404
    if not _user_can_view_request(user, blood_req):
        return jsonify({'error': 'Access restricted.'}), 403
    return jsonify({'responses': [r.to_dict() for r in blood_req.responses]})


@requests_bp.route('/<int:req_id>/responses', methods=['POST'])
@roles_required(Role.BLOOD_BANK, Role.ADMIN)
def respond_to_request(user, req_id):
    if user.role == Role.BLOOD_BANK and not user.institution_id:
        return jsonify({'error': 'User is not linked to a blood bank institution.'}), 403

    blood_req = db.session.get(BloodRequest, req_id)
    if not blood_req:
        return jsonify({'error': 'Blood request not found.'}), 404
    if blood_req.status in (RequestStatus.COMPLETED, RequestStatus.CANCELLED):
        return jsonify({'error': 'Cannot respond to a completed or cancelled request.'}), 400

    data = request.get_json() or {}
    status = data.get('status')
    available_units = data.get('available_units_reported')
    note = (data.get('response_note') or '').strip()

    if status not in ResponseStatus.VALID_BANK_RESPONSES:
        return jsonify({'error': f'Invalid response status. Must be one of: {ResponseStatus.VALID_BANK_RESPONSES}'}), 400

    bank_id = user.institution_id or data.get('blood_bank_id')
    if not bank_id:
        return jsonify({'error': 'Blood bank institution ID is required.'}), 400

    units_num = 0
    if status == ResponseStatus.CONFIRMED:
        try:
            units_num = int(available_units or 0)
            if units_num < 0:
                return jsonify({'error': 'Available units cannot be negative.'}), 400
        except (TypeError, ValueError):
            return jsonify({'error': 'Invalid available units count.'}), 400

    recipient = BloodBankResponse.query.filter_by(request_id=blood_req.id, blood_bank_id=bank_id).first()
    if recipient:
        recipient.status = status
        recipient.available_units_reported = units_num
        recipient.response_note = note
        recipient.action_by_name = user.name
        recipient.responded_at = datetime.now(timezone.utc)
    else:
        recipient = BloodBankResponse(
            request_id=blood_req.id,
            blood_bank_id=bank_id,
            status=status,
            available_units_reported=units_num,
            response_note=note,
            action_by_name=user.name,
            responded_at=datetime.now(timezone.utc),
        )
        db.session.add(recipient)

    db.session.flush()

    any_confirmed = any(r.status == ResponseStatus.CONFIRMED for r in blood_req.responses)
    if any_confirmed:
        blood_req.status = RequestStatus.CONFIRMED
    elif blood_req.status in (RequestStatus.PENDING, RequestStatus.ACTIVE):
        blood_req.status = RequestStatus.PARTIALLY_RESPONDED

    inst_name = user.institution.name if user.institution else 'Blood Centre'
    db.session.add(RequestEvent(
        request_id=blood_req.id,
        event_type='BANK_RESPONDED',
        institution_name=inst_name,
        actor_name=user.name,
        details=f"Response: '{status}' ({units_num} unit(s) reported). Physical crossmatch required before release."
    ))

    db.session.add(Notification(
        user_id=blood_req.created_by_user_id,
        role_target=blood_req.created_by_role,
        request_id=blood_req.id,
        notification_type='BANK_RESPONSE',
        title=f"Response from {inst_name}",
        message=f"{inst_name} responded '{status}' for {blood_req.reference_no}.",
    ))

    db.session.commit()
    log_audit('RESPOND_REQUEST', 'BLOOD_BANK_RESPONSE', actor=user, resource_id=recipient.id, details=status)

    return jsonify({
        'message': 'Blood bank response saved.',
        'response': recipient.to_dict(),
        'request': blood_req.to_dict(),
    })


@requests_bp.route('/<int:req_id>/select-bank', methods=['POST'])
@roles_required(Role.HOSPITAL, Role.ADMIN)
def select_bank(user, req_id):
    blood_req = db.session.get(BloodRequest, req_id)
    if not blood_req:
        return jsonify({'error': 'Blood request not found.'}), 404
    if not _user_can_manage_request(user, blood_req):
        return jsonify({'error': 'Unauthorized to modify this request.'}), 403

    data = request.get_json() or {}
    bank_id = data.get('bank_id')
    bank = db.session.get(Institution, bank_id) if bank_id else None
    if not bank or bank.institution_type != 'blood_bank':
        return jsonify({'error': 'Selected institution is not a valid blood bank.'}), 400

    blood_req.selected_bank_id = bank.id
    blood_req.status = RequestStatus.CONFIRMED
    db.session.add(RequestEvent(
        request_id=blood_req.id,
        event_type='BANK_SELECTED_FOR_FOLLOWUP',
        institution_name=blood_req.hospital_name,
        actor_name=user.name,
        details=f"Selected {bank.name} for phone coordination and pilot sample tube dispatch."
    ))
    db.session.add(Notification(
        role_target=Role.BLOOD_BANK,
        request_id=blood_req.id,
        notification_type='BANK_SELECTED',
        title=f"Pilot Tube Coordination Selected: {blood_req.reference_no}",
        message=f"{blood_req.hospital_name} selected {bank.name} for pilot tube dispatch.",
    ))

    db.session.commit()
    log_audit('SELECT_BANK', 'BLOOD_REQUEST', actor=user, resource_id=blood_req.id, details=bank.name)
    return jsonify({'request': blood_req.to_dict()})
