from flask import request
from app.extensions import db
from app.models.messaging import AuditLog


def log_audit(action: str, resource_type: str, actor=None, resource_id=None, details: str = None) -> None:
    ip = request.remote_addr if request else '127.0.0.1'
    entry = AuditLog(
        action=action,
        actor_id=actor.id if actor else None,
        actor_email=actor.email if actor else 'SYSTEM',
        actor_role=actor.role if actor else 'SYSTEM',
        resource_type=resource_type,
        resource_id=str(resource_id) if resource_id is not None else None,
        details=details,
        ip_address=ip
    )
    db.session.add(entry)
    db.session.commit()
