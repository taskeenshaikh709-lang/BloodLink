from datetime import datetime, timezone, timedelta
from app.extensions import db
from app.models import (
    User,
    Institution,
    BloodInventory,
    BloodRequest,
    BloodBankResponse,
    RequestEvent,
    Conversation,
    Message,
    Notification,
    AuditLog,
    Role,
    VerificationStatus,
    RequestStatus,
    ResponseStatus,
)


def seed_demo_data():
    """Seeds fictional Mumbai demonstration data if database is empty."""
    if Institution.query.first():
        return False

    now = datetime.now(timezone.utc)

    kem = Institution(
        name='KEM Hospital & Seth GS Medical College (DEMO)',
        institution_type='hospital',
        license_number='MH-MUM-HOSP-2024-0012',
        verification_status=VerificationStatus.VERIFIED,
        district='Mumbai City',
        suburb='Parel',
        address='Acharya Donde Marg, Parel, Mumbai 400012',
        contact_phone='+91 22 2410 7000',
        emergency_contact='+91 22 2413 6051',
        contact_email='transfusion.demo@kem.edu.in',
        operating_hours='24 Hours Emergency',
        is_demo=True,
    )
    lilavati = Institution(
        name='Lilavati Hospital & Research Centre (DEMO)',
        institution_type='hospital',
        license_number='MH-MUM-HOSP-2023-0481',
        verification_status=VerificationStatus.VERIFIED,
        district='Mumbai Suburban',
        suburb='Bandra West',
        address='Bandra Reclamation, Bandra West, Mumbai 400050',
        contact_phone='+91 22 2675 1000',
        emergency_contact='+91 22 2656 8000',
        contact_email='bloodreq.demo@lilavati.org',
        operating_hours='24 Hours Emergency',
        is_demo=True,
    )
    tata_bb = Institution(
        name='Tata Memorial Centre Blood Bank (DEMO)',
        institution_type='blood_bank',
        license_number='MH-MUM-BB-28C-1049',
        verification_status=VerificationStatus.VERIFIED,
        district='Mumbai City',
        suburb='Parel',
        address='Dr. E Borges Road, Parel, Mumbai 400012',
        contact_phone='+91 22 2417 7000',
        emergency_contact='+91 22 2417 7015',
        contact_email='bloodcentre@tmc-demo.gov.in',
        operating_hours='24x7 Component Lab',
        is_demo=True,
    )
    sbtc_bb = Institution(
        name='State Blood Transfusion Council Center (DEMO)',
        institution_type='blood_bank',
        license_number='MH-SBTC-CENT-0021',
        verification_status=VerificationStatus.VERIFIED,
        district='Mumbai City',
        suburb='Dadar West',
        address='Ranade Road, Dadar West, Mumbai 400028',
        contact_phone='+91 22 2430 8820',
        emergency_contact='+91 22 2430 9911',
        contact_email='dispatch@sbtc-demo.gov.in',
        operating_hours='24x7 Component Lab',
        is_demo=True,
    )
    sanjeevani_pending = Institution(
        name='Sanjeevani Voluntary Blood Centre (DEMO - Pending)',
        institution_type='blood_bank',
        license_number='MH-THN-BB-APPL-772',
        verification_status=VerificationStatus.PENDING,
        district='Thane',
        suburb='Thane West',
        address='Gokhale Road, Thane West 400602',
        contact_phone='+91 22 2533 1100',
        emergency_contact='+91 22 2533 1102',
        contact_email='admin@sanjeevani-demo.org',
        operating_hours='9:00 AM - 7:00 PM',
        is_demo=True,
    )

    db.session.add_all([kem, lilavati, tata_bb, sbtc_bb, sanjeevani_pending])
    db.session.flush()

    demo_users = [
        ('admin@bloodlink.org', 'Dr. Rajesh Sharma (Admin)', Role.ADMIN, None, '+91 98200 •••••'),
        ('hospital@bloodlink.org', 'Dr. Ananya Sen (Transfusion Officer)', Role.HOSPITAL, kem.id, '+91 98211 •••••'),
        ('bank@bloodlink.org', 'Kavita Deshmukh (Blood Centre In-Charge)', Role.BLOOD_BANK, tata_bb.id, '+91 98222 •••••'),
        ('public@bloodlink.org', 'Rohit K. Mehta (Family Caregiver)', Role.PUBLIC, None, '+91 98333 •••••'),
        ('donor@bloodlink.org', 'Pooja Nair (Voluntary Donor)', Role.DONOR, None, '+91 98444 •••••'),
    ]

    user_map = {}
    for email, name, role, inst_id, phone in demo_users:
        u = User(email=email, name=name, role=role, institution_id=inst_id, phone_masked=phone)
        u.set_password('demo123')
        db.session.add(u)
        user_map[email] = u

    db.session.flush()

    db.session.add_all([
        BloodInventory(institution_id=tata_bb.id, component='Packed Red Blood Cells (PRBC)', blood_group='O+', available_units=14, reserved_units=2, last_updated=now - timedelta(minutes=30)),
        BloodInventory(institution_id=tata_bb.id, component='Packed Red Blood Cells (PRBC)', blood_group='O-', available_units=3, reserved_units=1, last_updated=now - timedelta(minutes=25)),
        BloodInventory(institution_id=tata_bb.id, component='Platelet Concentrate (RDP)', blood_group='B+', available_units=18, reserved_units=4, last_updated=now - timedelta(minutes=20)),
        BloodInventory(institution_id=tata_bb.id, component='Fresh Frozen Plasma (FFP)', blood_group='AB+', available_units=9, reserved_units=0, last_updated=now - timedelta(hours=8)),
    ])

    req1 = BloodRequest(
        reference_no='BL-MUM-2026-8812',
        created_by_user_id=user_map['hospital@bloodlink.org'].id,
        created_by_role=Role.HOSPITAL,
        hospital_id=kem.id,
        hospital_name=kem.name,
        hospital_location='Parel, Mumbai City',
        treating_department='Emergency Trauma ICU',
        patient_ref='KEM-EMG-9021',
        blood_group='O-',
        component='Packed Red Blood Cells (PRBC)',
        quantity=3,
        urgency='critical',
        required_by='Within 2 Hours',
        clinical_notes='Road traffic collision standby.',
        contact_person='Dr. Ananya Sen',
        contact_phone_masked='+91 98211 •••••',
        status=RequestStatus.PARTIALLY_RESPONDED,
    )
    req2 = BloodRequest(
        reference_no='BL-PUB-2026-1044',
        created_by_user_id=user_map['public@bloodlink.org'].id,
        created_by_role=Role.PUBLIC,
        hospital_id=lilavati.id,
        hospital_name=lilavati.name,
        hospital_location='Bandra West, Mumbai',
        treating_department='Oncology Daycare Ward',
        patient_ref='LIL-ONC-331',
        blood_group='B+',
        component='Platelet Concentrate (RDP)',
        quantity=2,
        urgency='high',
        required_by='Within 6 Hours',
        clinical_notes='Platelet replacement requested.',
        contact_person='Rohit K. Mehta',
        contact_phone_masked='+91 98333 •••••',
        status=RequestStatus.PENDING,
    )
    db.session.add_all([req1, req2])
    db.session.flush()

    db.session.add_all([
        BloodBankResponse(
            request_id=req1.id,
            blood_bank_id=tata_bb.id,
            status=ResponseStatus.CONFIRMED,
            available_units_reported=2,
            response_note='2 PRBC O- units on shelf; pilot tube required.',
            action_by_name='Kavita Deshmukh',
            responded_at=now - timedelta(minutes=30),
        ),
        BloodBankResponse(
            request_id=req1.id,
            blood_bank_id=sbtc_bb.id,
            status=ResponseStatus.ACKNOWLEDGED,
            response_note='Checking secondary storage.',
            action_by_name='Duty Officer',
            responded_at=now - timedelta(minutes=20),
        ),
        BloodBankResponse(request_id=req2.id, blood_bank_id=tata_bb.id, status=ResponseStatus.SENT),
        BloodBankResponse(request_id=req2.id, blood_bank_id=sbtc_bb.id, status=ResponseStatus.SENT),
    ])

    conv1 = Conversation(request_id=req1.id)
    conv2 = Conversation(request_id=req2.id)
    db.session.add_all([conv1, conv2])
    db.session.flush()

    db.session.add_all([
        Message(
            conversation_id=conv1.id,
            request_id=req1.id,
            sender_user_id=user_map['hospital@bloodlink.org'].id,
            sender_name='Dr. Ananya Sen',
            sender_role=Role.HOSPITAL,
            sender_institution=kem.name,
            message='EDTA pilot crossmatch tube labeled and prepared.',
            is_read=True,
        ),
        Message(
            conversation_id=conv1.id,
            request_id=req1.id,
            sender_user_id=user_map['bank@bloodlink.org'].id,
            sender_name='Kavita Deshmukh',
            sender_role=Role.BLOOD_BANK,
            sender_institution=tata_bb.name,
            message='2 units of O- PRBC ready on shelf #4 for crossmatch.',
            is_read=True,
        ),
    ])

    db.session.add_all([
        RequestEvent(
            request_id=req1.id,
            event_type='REQUEST_CREATED',
            institution_name=kem.name,
            actor_name='Dr. Ananya Sen',
            details='Emergency request registered for 3 units of PRBC (O-).',
        ),
        RequestEvent(
            request_id=req2.id,
            event_type='REQUEST_CREATED',
            institution_name=lilavati.name,
            actor_name='Rohit K. Mehta',
            details='Caregiver request submitted for 2 units of RDP (B+).',
        ),
    ])

    db.session.add_all([
        Notification(
            user_id=user_map['hospital@bloodlink.org'].id,
            role_target=Role.HOSPITAL,
            request_id=req1.id,
            notification_type='BANK_RESPONSE',
            title='Availability Confirmed for BL-MUM-2026-8812',
            message='Tata Memorial Centre Blood Bank confirmed 2 units of PRBC (O-).',
        ),
        Notification(
            role_target=Role.BLOOD_BANK,
            request_id=req1.id,
            notification_type='NEW_REQUEST',
            title='New Critical Blood Alert [O-]',
            message='KEM Hospital requires 3 units of PRBC (O-) within 2 hours.',
        ),
        Notification(
            user_id=user_map['public@bloodlink.org'].id,
            role_target=Role.PUBLIC,
            request_id=req2.id,
            notification_type='NEW_REQUEST',
            title='Request BL-PUB-2026-1044 Submitted',
            message='Your request has been routed to verified Mumbai blood centres.',
        ),
    ])

    db.session.add(AuditLog(
        action='SYSTEM_SEED',
        actor_email='system@bloodlink.org',
        actor_role='SYSTEM',
        resource_type='SYSTEM',
        details='Initialized fictional Mumbai demo dataset.',
    ))

    db.session.commit()
    return True
