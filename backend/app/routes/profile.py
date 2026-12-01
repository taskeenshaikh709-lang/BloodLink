from flask import Blueprint, request, jsonify
from app.extensions import db
from app.utils import roles_required, mask_phone, log_audit

profile_bp = Blueprint('profile', __name__, url_prefix='/api/v1/profile')


@profile_bp.route('', methods=['GET'])
@roles_required()
def get_profile(user):
    return jsonify({'user': user.to_dict()})


@profile_bp.route('', methods=['PATCH'])
@roles_required()
def update_profile(user):
    data = request.get_json() or {}
    name = (data.get('name') or '').strip()
    phone = data.get('phone')

    if name:
        user.name = name
    if phone is not None and str(phone).strip():
        user.phone_masked = mask_phone(str(phone))

    db.session.commit()
    log_audit('PROFILE_UPDATED', 'USER', actor=user, resource_id=user.id, details='Updated profile fields')

    return jsonify({
        'message': 'Profile updated successfully.',
        'user': user.to_dict(),
    })
