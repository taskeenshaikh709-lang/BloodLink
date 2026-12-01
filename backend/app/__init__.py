from datetime import datetime, timezone
from flask import Flask, jsonify
from flask_cors import CORS
from sqlalchemy import text
from app.config import Config
from app.extensions import db, migrate, jwt
from app.models import TokenBlocklist
from app.routes import register_blueprints
from app.seed import seed_demo_data


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": app.config.get('CORS_ORIGINS'),
                "methods": ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
                "allow_headers": ["Content-Type", "Authorization"],
                "expose_headers": ["Content-Type", "Authorization"],
                "max_age": 3600,
            }
        },
    )
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    @jwt.token_in_blocklist_loader
    def check_if_token_revoked(jwt_header, jwt_payload):
        jti = jwt_payload.get('jti')
        return TokenBlocklist.query.filter_by(jti=jti).first() is not None

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({'error': 'Session expired. Please sign in again.'}), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        return jsonify({'error': 'Invalid authentication token.'}), 401

    @jwt.unauthorized_loader
    def missing_token_callback(error):
        return jsonify({'error': 'Authentication token is missing.'}), 401

    register_blueprints(app)

    @app.route('/api/v1/health', methods=['GET'])
    @app.route('/api/health', methods=['GET'])
    def health_check():
        try:
            db.session.execute(text('SELECT 1'))
            db_status = 'connected'
        except Exception:
            return jsonify({
                'status': 'unhealthy',
                'database': 'disconnected',
                'platform': 'BloodLink Emergency Blood Coordination API',
                'timestamp': datetime.now(timezone.utc).isoformat(),
            }), 503

        return jsonify({
            'status': 'healthy',
            'database': db_status,
            'platform': 'BloodLink Emergency Blood Coordination API',
            'timestamp': datetime.now(timezone.utc).isoformat(),
            'stale_threshold_hours': app.config.get('STALE_INVENTORY_HOURS', 6),
        })

    @app.errorhandler(404)
    def not_found(_err):
        return jsonify({'error': 'Resource not found.'}), 404

    @app.errorhandler(500)
    def server_error(_err):
        return jsonify({'error': 'An unexpected server error occurred.'}), 500

    @app.cli.command('seed')
    def seed_command():
        """Seed database with fictional Mumbai demo data."""
        created = seed_demo_data()
        if created:
            print('Demo seed data inserted successfully.')
        else:
            print('Database already contains data; skipping seed.')

    return app
