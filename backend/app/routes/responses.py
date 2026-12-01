from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import BloodBankResponse, RequestEvent, ResponseStatus, RequestStatus, Role
from app.utils import roles_required, log_audit

responses_bp = Blueprint('responses', __name__, url_prefix='/api/v1/responses')


@responses_bp.route('/<int:resp_id>', methods=['PATCH'])
@roles_required(Role.BLOOD_BANK, Role.ADMIN)
def update_response(user, resp_id):
    resp = db.session.get(BloodBankResponse, resp_id)
    if not resp:
        return jsonify({'error': 'Response record not found.'}), 404

    if user.role == Role.BLOOD_BANK and resp.blood_bank_id != user.institution_id:
        return jsonify({'error': 'Unauthorized to modify another blood bank response.'}), 403

    blood_req = resp.request
    if blood_req.status in (RequestStatus.COMPLETED, RequestStatus.CANCELLED):
        return jsonify({'error': 'Cannot modify response on a closed or cancelled request.'}), 400

    data = request.get_json() or {}
    new_status = data.get('status', resp.status)
    if new_status not in ResponseStatus.VALID_BANK_RESPONSES:
        return jsonify({'error': 'Invalid response status.'}), 400

    resp.status = new_status
    if 'available_units_reported' in data:
        resp.available_units_reported = max(0, int(data.get('available_units_reported') or 0))
    if 'response_note' in data:
        resp.response_note = (data.get('response_note') or '').strip()
    resp.action_by_name = user.name
    resp.responded_at = datetime.now(timezone.utc)

    db.session.add(RequestEvent(
        request_id=blood_req.id,
        event_type='BANK_RESPONSE_UPDATED',
        institution_name=resp.blood_bank.name if resp.blood_bank else 'Blood Centre',
        actor_name=user.name,
        details=f"Updated response to '{new_status}'."
    ))
    db.session.commit()
    log_audit('UPDATE_RESPONSE', 'BLOOD_BANK_RESPONSE', actor=user, resource_id=resp.id, details=new_status)
    return jsonify({'response': resp.to_dict()})
