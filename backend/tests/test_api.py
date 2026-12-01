import pytest
from app import create_app
from app.config import TestingConfig
from app.extensions import db
from app.seed import seed_demo_data


@pytest.fixture
def client():
    app = create_app(TestingConfig)
    with app.app_context():
        db.create_all()
        seed_demo_data()
    with app.test_client() as test_client:
        yield test_client


def _auth_headers(client, email, password='demo123'):
    res = client.post('/api/v1/auth/login', json={'email': email, 'password': password})
    assert res.status_code == 200
    token = res.get_json()['token']
    return {'Authorization': f'Bearer {token}'}


def test_health_endpoint(client):
    res = client.get('/api/v1/health')
    assert res.status_code == 200
    assert res.get_json()['status'] == 'healthy'


def test_register_login_logout_and_password_change(client):
    # Register new caregiver
    reg_res = client.post('/api/v1/auth/register', json={
        'name': 'Test Caregiver',
        'email': 'new.caregiver@example.com',
        'password': 'password123',
        'role': 'public',
        'phone': '9876543210',
    })
    assert reg_res.status_code == 201
    token = reg_res.get_json()['token']
    headers = {'Authorization': f'Bearer {token}'}

    # Duplicate email rejected
    dup_res = client.post('/api/v1/auth/register', json={
        'name': 'Dup',
        'email': 'new.caregiver@example.com',
        'password': 'password123',
        'role': 'public',
    })
    assert dup_res.status_code == 409

    # New hospital starts unverified (pending)
    hosp_res = client.post('/api/v1/auth/register', json={
        'name': 'Dr. Test',
        'email': 'new.hosp@example.com',
        'password': 'password123',
        'role': 'hospital',
        'institution_name': 'Test Care Hospital',
    })
    assert hosp_res.status_code == 201
    inst_id = hosp_res.get_json()['user']['institution_id']
    inst_check = client.get(f'/api/v1/institutions/{inst_id}')
    assert inst_check.get_json()['institution']['verification_status'] == 'pending'

    # Change password & re-login
    cp_res = client.post('/api/v1/auth/change-password', json={
        'current_password': 'password123',
        'new_password': 'newpassword456',
    }, headers=headers)
    assert cp_res.status_code == 200

    # Logout revokes token
    lo_res = client.post('/api/v1/auth/logout', headers=headers)
    assert lo_res.status_code == 200
    me_after = client.get('/api/v1/auth/me', headers=headers)
    assert me_after.status_code == 401


def test_rbac_and_request_lifecycle(client):
    # Unauthenticated blocked
    assert client.get('/api/v1/requests').status_code == 401

    pub_headers = _auth_headers(client, 'public@bloodlink.org')
    hosp_headers = _auth_headers(client, 'hospital@bloodlink.org')
    bank_headers = _auth_headers(client, 'bank@bloodlink.org')

    # Patient creates request
    create_res = client.post('/api/v1/requests', json={
        'blood_group': 'O+',
        'component': 'Packed Red Blood Cells (PRBC)',
        'quantity': 2,
        'urgency': 'high',
        'required_by': 'Within 4 Hours',
        'patient_ref': 'TEST-PAT-77',
        'hospital_name': 'Lilavati Hospital',
        'hospital_location': 'Bandra West',
    }, headers=pub_headers)
    assert create_res.status_code == 201
    req_id = create_res.get_json()['request']['id']

    # Patient cannot respond as blood bank
    forbidden_resp = client.post(f'/api/v1/requests/{req_id}/responses', json={
        'status': 'Availability Confirmed',
        'available_units_reported': 2,
    }, headers=pub_headers)
    assert forbidden_resp.status_code == 403

    # Blood bank responds -> status becomes confirmed (NOT completed)
    resp_res = client.post(f'/api/v1/requests/{req_id}/responses', json={
        'status': 'Availability Confirmed',
        'available_units_reported': 2,
        'response_note': '2 units ready for crossmatch.',
    }, headers=bank_headers)
    assert resp_res.status_code == 200
    assert resp_res.get_json()['request']['status'] == 'confirmed'

    # Unrelated hospital cannot cancel patient's request
    unauth_cancel = client.post(f'/api/v1/requests/{req_id}/cancel', json={'reason': 'Test'}, headers=hosp_headers)
    assert unauth_cancel.status_code == 403

    # Owner patient can cancel their own request
    cancel_res = client.post(f'/api/v1/requests/{req_id}/cancel', json={'reason': 'Resolved locally'}, headers=pub_headers)
    assert cancel_res.status_code == 200
    assert cancel_res.get_json()['request']['status'] == 'cancelled'


def test_messaging_notifications_and_profile(client):
    hosp_headers = _auth_headers(client, 'hospital@bloodlink.org')
    bank_headers = _auth_headers(client, 'bank@bloodlink.org')

    # Empty message rejected
    empty_msg = client.post('/api/v1/requests/1/messages', json={'message': '   '}, headers=hosp_headers)
    assert empty_msg.status_code == 400

    # Valid message persisted and retrieved
    msg_res = client.post('/api/v1/requests/1/messages', json={'message': 'Sample dispatched.'}, headers=hosp_headers)
    assert msg_res.status_code == 201

    list_res = client.get('/api/v1/requests/1/messages', headers=bank_headers)
    assert list_res.status_code == 200
    assert any('Sample dispatched.' in m['message'] for m in list_res.get_json()['messages'])

    # Notifications unread count & mark read
    unread_res = client.get('/api/v1/notifications/unread-count', headers=bank_headers)
    assert unread_res.status_code == 200
    assert unread_res.get_json()['unread_count'] >= 1

    notifs = client.get('/api/v1/notifications', headers=bank_headers).get_json()['notifications']
    mark_res = client.patch(f"/api/v1/notifications/{notifs[0]['id']}/read", headers=bank_headers)
    assert mark_res.status_code == 200
    assert mark_res.get_json()['notification']['is_read'] is True

    # Profile update cannot escalate role
    prof_res = client.patch('/api/v1/profile', json={'name': 'Updated Name', 'role': 'admin'}, headers=hosp_headers)
    assert prof_res.status_code == 200
    assert prof_res.get_json()['user']['name'] == 'Updated Name'
    assert prof_res.get_json()['user']['role'] == 'hospital'
