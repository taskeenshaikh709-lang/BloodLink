from functools import wraps
from flask import jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from app.extensions import db
from app.models.user import User


def get_current_user():
    identity = get_jwt_identity()
    if identity is None:
        return None
    try:
        user_id = int(identity)
    except (TypeError, ValueError):
        return None
    return db.session.get(User, user_id)


def roles_required(*allowed_roles):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            user = get_current_user()
            if not user:
                return jsonify({'error': 'Authentication required.'}), 401
            if not user.is_active:
                return jsonify({'error': 'Account is deactivated or suspended.'}), 403
            if allowed_roles and user.role not in allowed_roles:
                return jsonify({
                    'error': f'Access denied. Required role: {", ".join(allowed_roles)}.'
                }), 403
            return fn(user, *args, **kwargs)
        return wrapper
    return decorator
