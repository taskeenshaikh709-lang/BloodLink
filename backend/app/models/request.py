from datetime import datetime, timezone
from app.extensions import db


class RequestStatus:
    PENDING = 'pending'
    ACTIVE = 'active'
    PARTIALLY_RESPONDED = 'partially_responded'
    CONFIRMED = 'confirmed'
    COMPLETED = 'completed'
    CANCELLED = 'cancelled'
    ALL = [PENDING, ACTIVE, PARTIALLY_RESPONDED, CONFIRMED, COMPLETED, CANCELLED]


class ResponseStatus:
    SENT = 'Sent'
    ACKNOWLEDGED = 'Acknowledged'
    CONFIRMED = 'Availability Confirmed'
    NOT_AVAILABLE = 'Not Available'
    MORE_INFO_REQUIRED = 'More Information Required'
    WITHDRAWN = 'Withdrawn'
    CANCELLED = 'Cancelled'
    VALID_BANK_RESPONSES = [ACKNOWLEDGED, CONFIRMED, NOT_AVAILABLE, MORE_INFO_REQUIRED, WITHDRAWN]


class BloodGroup:
    ALL = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']


class BloodComponent:
    ALL = [
        'Whole Blood',
        'Packed Red Blood Cells (PRBC)',
        'Platelet Concentrate (RDP)',
        'Single Donor Platelets (SDP)',
        'Fresh Frozen Plasma (FFP)',
        'Cryoprecipitate'
    ]


class BloodRequest(db.Model):
    __tablename__ = 'blood_requests'

    id = db.Column(db.Integer, primary_key=True)
    reference_no = db.Column(db.String(32), unique=True, nullable=False, index=True)
    created_by_user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    created_by_role = db.Column(db.String(32), nullable=False, default='public')
    hospital_id = db.Column(db.Integer, db.ForeignKey('institutions.id'), nullable=True, index=True)
    hospital_name = db.Column(db.String(150), nullable=False)
    hospital_location = db.Column(db.String(150), nullable=False)
    treating_department = db.Column(db.String(100), default='Emergency & Critical Care')
    patient_ref = db.Column(db.String(64), nullable=False)

    blood_group = db.Column(db.String(16), nullable=False)
    component = db.Column(db.String(64), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    urgency = db.Column(db.String(32), nullable=False, default='high')
    required_by = db.Column(db.String(64), nullable=False)

    clinical_notes = db.Column(db.String(255), nullable=True)
    contact_person = db.Column(db.String(100), nullable=False)
    contact_phone_masked = db.Column(db.String(32), nullable=False, default='+91 98••••••••')

    status = db.Column(db.String(32), default=RequestStatus.PENDING, nullable=False, index=True)
    selected_bank_id = db.Column(db.Integer, db.ForeignKey('institutions.id'), nullable=True)

    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)
    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )
    closed_at = db.Column(db.DateTime, nullable=True)

    responses = db.relationship('BloodBankResponse', back_populates='request', cascade='all, delete-orphan')
    events = db.relationship('RequestEvent', back_populates='request', cascade='all, delete-orphan', order_by='RequestEvent.timestamp.desc()')
    conversations = db.relationship('Conversation', back_populates='request', cascade='all, delete-orphan')

    def to_dict(self) -> dict:
        return {
            'id': self.id,
            'reference_no': self.reference_no,
            'created_by_user_id': self.created_by_user_id,
            'created_by_role': self.created_by_role,
            'hospital_id': self.hospital_id,
            'hospital_name': self.hospital_name,
            'hospital_location': self.hospital_location,
            'treating_department': self.treating_department,
            'patient_ref': self.patient_ref,
            'blood_group': self.blood_group,
            'component': self.component,
            'quantity': self.quantity,
            'urgency': self.urgency,
            'required_by': self.required_by,
            'clinical_notes': self.clinical_notes,
            'contact_person': self.contact_person,
            'contact_phone_masked': self.contact_phone_masked,
            'status': self.status,
            'selected_bank_id': self.selected_bank_id,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'closed_at': self.closed_at.isoformat() if self.closed_at else None,
            'responses_summary': [r.to_dict() for r in self.responses],
            'events': [e.to_dict() for e in self.events],
        }


class BloodBankResponse(db.Model):
    __tablename__ = 'blood_bank_responses'
    __table_args__ = (
        db.UniqueConstraint('request_id', 'blood_bank_id', name='uq_request_blood_bank'),
    )

    id = db.Column(db.Integer, primary_key=True)
    request_id = db.Column(db.Integer, db.ForeignKey('blood_requests.id'), nullable=False, index=True)
    blood_bank_id = db.Column(db.Integer, db.ForeignKey('institutions.id'), nullable=False, index=True)
    status = db.Column(db.String(64), default=ResponseStatus.SENT, nullable=False)
    available_units_reported = db.Column(db.Integer, nullable=True)
    response_note = db.Column(db.String(255), nullable=True)
    action_by_name = db.Column(db.String(100), nullable=True)
    responded_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    request = db.relationship('BloodRequest', back_populates='responses')
    blood_bank = db.relationship('Institution')

    def to_dict(self) -> dict:
        return {
            'id': self.id,
            'request_id': self.request_id,
            'blood_bank_id': self.blood_bank_id,
            'blood_bank_name': self.blood_bank.name if self.blood_bank else None,
            'blood_bank_district': self.blood_bank.district if self.blood_bank else None,
            'blood_bank_suburb': self.blood_bank.suburb if self.blood_bank else None,
            'blood_bank_phone': self.blood_bank.contact_phone if self.blood_bank else None,
            'status': self.status,
            'available_units_reported': self.available_units_reported,
            'response_note': self.response_note,
            'action_by_name': self.action_by_name,
            'responded_at': self.responded_at.isoformat() if self.responded_at else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class RequestEvent(db.Model):
    __tablename__ = 'request_events'

    id = db.Column(db.Integer, primary_key=True)
    request_id = db.Column(db.Integer, db.ForeignKey('blood_requests.id'), nullable=False, index=True)
    event_type = db.Column(db.String(64), nullable=False)
    institution_name = db.Column(db.String(150), nullable=True)
    actor_name = db.Column(db.String(100), nullable=False)
    details = db.Column(db.Text, nullable=False)
    timestamp = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    request = db.relationship('BloodRequest', back_populates='events')

    def to_dict(self) -> dict:
        return {
            'id': self.id,
            'request_id': self.request_id,
            'event_type': self.event_type,
            'institution_name': self.institution_name,
            'actor_name': self.actor_name,
            'details': self.details,
            'timestamp': self.timestamp.isoformat() if self.timestamp else None,
        }
