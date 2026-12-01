from flask import Blueprint, jsonify
from app.extensions import db
from app.models import Notification
from app.utils import roles_required

notifications_bp = Blueprint('notifications', __name__, url_prefix='/api/v1/notifications')


def _user_notifications_query(user):
    return Notification.query.filter(
        (Notification.user_id == user.id) |
        ((Notification.user_id.is_(None)) & (Notification.role_target == user.role))
    )


@notifications_bp.route('', methods=['GET'])
@roles_required()
def get_notifications(user):
    items = _user_notifications_query(user).order_by(Notification.created_at.desc()).limit(50).all()
    return jsonify({'notifications': [n.to_dict() for n in items]})


@notifications_bp.route('/unread-count', methods=['GET'])
@roles_required()
def get_unread_count(user):
    count = _user_notifications_query(user).filter_by(is_read=False).count()
    return jsonify({'unread_count': count})


@notifications_bp.route('/<int:notif_id>/read', methods=['PATCH', 'POST'])
@roles_required()
def mark_read(user, notif_id):
    notif = db.session.get(Notification, notif_id)
    if not notif:
        return jsonify({'error': 'Notification not found.'}), 404

    if notif.user_id and notif.user_id != user.id:
        return jsonify({'error': 'Unauthorized to access this notification.'}), 403
    if notif.user_id is None and notif.role_target != user.role:
        return jsonify({'error': 'Unauthorized to access this notification.'}), 403

    notif.is_read = True
    db.session.commit()
    return jsonify({'message': 'Notification marked as read.', 'notification': notif.to_dict()})


@notifications_bp.route('/read-all', methods=['POST'])
@roles_required()
def mark_all_read(user):
    items = _user_notifications_query(user).filter_by(is_read=False).all()
    for n in items:
        n.is_read = True
    db.session.commit()
    return jsonify({'message': 'All notifications marked as read.'})
