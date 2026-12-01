from app.routes.auth import auth_bp
from app.routes.requests import requests_bp
from app.routes.responses import responses_bp
from app.routes.messages import messages_bp
from app.routes.notifications import notifications_bp
from app.routes.profile import profile_bp
from app.routes.institutions import institutions_bp
from app.routes.admin import admin_bp


def register_blueprints(app):
    app.register_blueprint(auth_bp)
    app.register_blueprint(requests_bp)
    app.register_blueprint(responses_bp)
    app.register_blueprint(messages_bp)
    app.register_blueprint(notifications_bp)
    app.register_blueprint(profile_bp)
    app.register_blueprint(institutions_bp)
    app.register_blueprint(admin_bp)
