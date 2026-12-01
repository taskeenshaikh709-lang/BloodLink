from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import create_access_token, jwt_required, get_jwt
from app.extensions import db
from app.models import User, Institution, TokenBlocklist, Role, VerificationStatus
from app.utils import roles_required, is_valid_email, is_valid_password, mask_phone, log_audit

auth_bp = Blueprint('auth', __name__, url_prefix='/api/v1/auth')


@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    name = (data.get('name') or '').strip()
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''
    role = (data.get('role') or Role.PUBLIC).strip()
    phone = (data.get('phone') or '').strip()

    if not name:
        return jsonify({'error': 'Name is required.'}), 400
    if not is_valid_email(email):
        return jsonify({'error': 'A valid email address is required.'}), 400
    if not is_valid_password(password):
        return jsonify({'error': 'Password must be at least 6 characters long.'}), 400
    if role not in [Role.PUBLIC, Role.HOSPITAL, Role.BLOOD_BANK, Role.DONOR]:
        return jsonify({'error': 'Invalid registration role.'}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'An account with this email already exists.'}), 409

    institution_id = None
    if role in (Role.HOSPITAL, Role.BLOOD_BANK):
        inst_name = (data.get('institution_name') or '').strip()
        license_no = (data.get('license_number') or '').strip()
        district = (data.get('district') or 'Mumbai City').strip()
        suburb = (data.get('suburb') or district).strip()
        address = (data.get('address') or suburb).strip()

        if not inst_name:
            return jsonify({'error': 'Institution name is required for hospital or blood bank accounts.'}), 400

        inst = Institution(
            name=inst_name,
            institution_type=role,
            license_number=license_no or 'PENDING-VERIFICATION',
            verification_status=VerificationStatus.PENDING,
            district=district,
            suburb=suburb,
            address=address,
            contact_phone=mask_phone(phone),
            emergency_contact=mask_phone(phone),
            contact_email=email,
            is_demo=False,
        )
        db.session.add(inst)
        db.session.flush()
        institution_id = inst.id

    user = User(
        name=name,
        email=email,
        role=role,
        phone_masked=mask_phone(phone),
        institution_id=institution_id,
        is_active=True,
    )
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    token = create_access_token(identity=str(user.id))
    log_audit('USER_REGISTERED', 'AUTH', actor=user, resource_id=user.id, details=f"Registered as {role}")

    return jsonify({
        'message': 'Account registered successfully.',
        'token': token,
        'user': user.to_dict(),
    }), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''

    if not email or not password:
        return jsonify({'error': 'Email and password are required.'}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({'error': 'Invalid email or password.'}), 401

    if not user.is_active:
        return jsonify({'error': 'This account has been deactivated or suspended.'}), 403

    token = create_access_token(identity=str(user.id))
    log_audit('USER_LOGIN', 'AUTH', actor=user, resource_id=user.id, details=f"Logged in as {user.role}")

    return jsonify({
        'token': token,
        'user': user.to_dict(),
    })


@auth_bp.route('/me', methods=['GET'])
@roles_required()
def get_me(user):
    return jsonify({'user': user.to_dict()})


@auth_bp.route('/logout', methods=['POST'])
@jwt_required()
def logout():
    jti = get_jwt().get('jti')
    if jti and not TokenBlocklist.query.filter_by(jti=jti).first():
        db.session.add(TokenBlocklist(jti=jti))
        db.session.commit()
    return jsonify({'message': 'Signed out successfully.'})


@auth_bp.route('/change-password', methods=['POST'])
@roles_required()
def change_password(user):
    data = request.get_json() or {}
    current_password = data.get('current_password') or ''
    new_password = data.get('new_password') or ''

    if not user.check_password(current_password):
        return jsonify({'error': 'Current password is incorrect.'}), 401
    if not is_valid_password(new_password):
        return jsonify({'error': 'New password must be at least 6 characters long.'}), 400

    user.set_password(new_password)
    db.session.commit()
    log_audit('PASSWORD_CHANGED', 'AUTH', actor=user, resource_id=user.id, details='User updated password')
    return jsonify({'message': 'Password updated successfully.'})


@auth_bp.route('/demo-switch', methods=['POST'])
def demo_switch():
    if not current_app.config.get('ENABLE_DEMO_SWITCH', True):
        return jsonify({'error': 'Demo mode is disabled in this environment.'}), 403

    data = request.get_json() or {}
    target_role = data.get('role', Role.HOSPITAL)

    demo_emails = {
        Role.HOSPITAL: 'hospital@bloodlink.org',
        Role.BLOOD_BANK: 'bank@bloodlink.org',
        Role.PUBLIC: 'public@bloodlink.org',
        Role.DONOR: 'donor@bloodlink.org',
        Role.ADMIN: 'admin@bloodlink.org',
    }

    email = demo_emails.get(target_role)
    if not email:
        return jsonify({'error': 'Invalid demo role.'}), 400

    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({'error': 'Demo seed user not found. Run `flask seed` first.'}), 404

    token = create_access_token(identity=str(user.id))
    log_audit('DEMO_ROLE_SWITCH', 'AUTH', actor=user, resource_id=user.id, details=f"Switched to {target_role}")

    return jsonify({
        'token': token,
        'user': user.to_dict(),
    })
