from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import BloodRequest, Conversation, Message, Notification, RequestStatus, Role
from app.routes.requests import _user_can_view_request
from app.utils import roles_required, log_audit

messages_bp = Blueprint('messages', __name__, url_prefix='/api/v1')


def _get_or_create_conversation(req_id: int) -> Conversation:
    conv = Conversation.query.filter_by(request_id=req_id).first()
    if not conv:
        conv = Conversation(request_id=req_id)
        db.session.add(conv)
        db.session.flush()
    return conv


@messages_bp.route('/requests/<int:req_id>/conversations', methods=['GET'])
@roles_required(Role.PUBLIC, Role.HOSPITAL, Role.BLOOD_BANK, Role.ADMIN)
def get_request_conversation(user, req_id):
    blood_req = db.session.get(BloodRequest, req_id)
    if not blood_req:
        return jsonify({'error': 'Blood request not found.'}), 404
    if not _user_can_view_request(user, blood_req):
        return jsonify({'error': 'Access restricted for this conversation.'}), 403

    conv = _get_or_create_conversation(req_id)
    db.session.commit()
    return jsonify({'conversation': conv.to_dict()})


@messages_bp.route('/conversations/<int:conv_id>/messages', methods=['GET'])
@roles_required(Role.PUBLIC, Role.HOSPITAL, Role.BLOOD_BANK, Role.ADMIN)
def get_conversation_messages(user, conv_id):
    conv = db.session.get(Conversation, conv_id)
    if not conv:
        return jsonify({'error': 'Conversation not found.'}), 404
    if not _user_can_view_request(user, conv.request):
        return jsonify({'error': 'Access restricted for this conversation.'}), 403

    return jsonify({'messages': [m.to_dict() for m in conv.messages]})


@messages_bp.route('/requests/<int:req_id>/messages', methods=['GET'])
@roles_required(Role.PUBLIC, Role.HOSPITAL, Role.BLOOD_BANK, Role.ADMIN)
def get_messages_by_request(user, req_id):
    blood_req = db.session.get(BloodRequest, req_id)
    if not blood_req:
        return jsonify({'error': 'Blood request not found.'}), 404
    if not _user_can_view_request(user, blood_req):
        return jsonify({'error': 'Access restricted for this conversation.'}), 403

    conv = _get_or_create_conversation(req_id)
    db.session.commit()
    return jsonify({
        'conversation_id': conv.id,
        'request_id': req_id,
        'messages': [m.to_dict() for m in conv.messages],
    })


def _post_message_to_request(user, blood_req: BloodRequest, conv: Conversation, text: str):
    if blood_req.status in (RequestStatus.COMPLETED, RequestStatus.CANCELLED):
        return jsonify({'error': 'Cannot post messages to a completed or cancelled request.'}), 400
    if not text:
        return jsonify({'error': 'Message text cannot be empty.'}), 400
    if len(text) > 1000:
        return jsonify({'error': 'Message text cannot exceed 1000 characters.'}), 400

    inst_name = user.institution.name if user.institution else blood_req.hospital_name
    msg = Message(
        conversation_id=conv.id,
        request_id=blood_req.id,
        sender_user_id=user.id,
        sender_name=user.name,
        sender_role=user.role,
        sender_institution=inst_name,
        message=text,
        is_read=False,
    )
    db.session.add(msg)

    notify_role = Role.BLOOD_BANK if user.role != Role.BLOOD_BANK else blood_req.created_by_role
    notify_user_id = blood_req.created_by_user_id if user.role == Role.BLOOD_BANK else None

    db.session.add(Notification(
        user_id=notify_user_id,
        role_target=notify_role,
        request_id=blood_req.id,
        notification_type='NEW_MESSAGE',
        tab='chat',
        title=f"New Message on {blood_req.reference_no}",
        message=f"{user.name}: {text[:80]}{'...' if len(text) > 80 else ''}",
    ))

    db.session.commit()
    log_audit('SEND_MESSAGE', 'MESSAGE', actor=user, resource_id=msg.id, details=blood_req.reference_no)
    return jsonify({'message': 'Message sent.', 'item': msg.to_dict()}), 201


@messages_bp.route('/conversations/<int:conv_id>/messages', methods=['POST'])
@roles_required(Role.PUBLIC, Role.HOSPITAL, Role.BLOOD_BANK, Role.ADMIN)
def post_conversation_message(user, conv_id):
    conv = db.session.get(Conversation, conv_id)
    if not conv:
        return jsonify({'error': 'Conversation not found.'}), 404
    if not _user_can_view_request(user, conv.request):
        return jsonify({'error': 'Access restricted for this conversation.'}), 403

    data = request.get_json() or {}
    text = (data.get('message') or data.get('text') or '').strip()
    return _post_message_to_request(user, conv.request, conv, text)


@messages_bp.route('/requests/<int:req_id>/messages', methods=['POST'])
@roles_required(Role.PUBLIC, Role.HOSPITAL, Role.BLOOD_BANK, Role.ADMIN)
def post_message_by_request(user, req_id):
    blood_req = db.session.get(BloodRequest, req_id)
    if not blood_req:
        return jsonify({'error': 'Blood request not found.'}), 404
    if not _user_can_view_request(user, blood_req):
        return jsonify({'error': 'Access restricted for this conversation.'}), 403

    conv = _get_or_create_conversation(req_id)
    data = request.get_json() or {}
    text = (data.get('message') or data.get('text') or '').strip()
    return _post_message_to_request(user, blood_req, conv, text)
