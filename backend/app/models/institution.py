from datetime import datetime, timezone
from app.extensions import db


class VerificationStatus:
    PENDING = 'pending'
    VERIFIED = 'verified'
    REJECTED = 'rejected'
    SUSPENDED = 'suspended'
    ALL = [PENDING, VERIFIED, REJECTED, SUSPENDED]


class Institution(db.Model):
    __tablename__ = 'institutions'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False)
    institution_type = db.Column(db.String(32), nullable=False)  # 'hospital' | 'blood_bank'
    license_number = db.Column(db.String(80), nullable=True)
    verification_status = db.Column(db.String(32), default=VerificationStatus.PENDING, nullable=False)
    district = db.Column(db.String(64), nullable=False, default='Mumbai City')
    suburb = db.Column(db.String(64), nullable=False, default='Mumbai')
    address = db.Column(db.String(255), nullable=False, default='')
    contact_phone = db.Column(db.String(32), nullable=True)
    emergency_contact = db.Column(db.String(32), nullable=True)
    contact_email = db.Column(db.String(120), nullable=True)
    operating_hours = db.Column(db.String(100), default='24 Hours')
    is_demo = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    users = db.relationship('User', back_populates='institution')
    inventory = db.relationship('BloodInventory', back_populates='institution', cascade='all, delete-orphan')

    def to_dict(self) -> dict:
        return {
            'id': self.id,
            'name': self.name,
            'institution_type': self.institution_type,
            'license_number': self.license_number,
            'verification_status': self.verification_status,
            'district': self.district,
            'suburb': self.suburb,
            'address': self.address,
            'contact_phone': self.contact_phone,
            'emergency_contact': self.emergency_contact,
            'contact_email': self.contact_email,
            'operating_hours': self.operating_hours,
            'is_demo': self.is_demo,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }


class BloodInventory(db.Model):
    __tablename__ = 'blood_inventory'

    id = db.Column(db.Integer, primary_key=True)
    institution_id = db.Column(db.Integer, db.ForeignKey('institutions.id'), nullable=False, index=True)
    component = db.Column(db.String(64), nullable=False)
    blood_group = db.Column(db.String(16), nullable=False)
    available_units = db.Column(db.Integer, default=0, nullable=False)
    reserved_units = db.Column(db.Integer, default=0, nullable=False)
    notes = db.Column(db.String(255), nullable=True)
    last_updated = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    institution = db.relationship('Institution', back_populates='inventory')

    def is_stale(self, hours_threshold: int = 6) -> bool:
        if not self.last_updated:
            return True
        now = datetime.now(timezone.utc)
        updated = self.last_updated.replace(tzinfo=timezone.utc) if self.last_updated.tzinfo is None else self.last_updated
        return (now - updated).total_seconds() >= (hours_threshold * 3600)

    def to_dict(self, hours_threshold: int = 6) -> dict:
        return {
            'id': self.id,
            'institution_id': self.institution_id,
            'component': self.component,
            'blood_group': self.blood_group,
            'available_units': self.available_units,
            'reserved_units': self.reserved_units,
            'notes': self.notes,
            'last_updated': self.last_updated.isoformat() if self.last_updated else None,
            'is_stale': self.is_stale(hours_threshold),
        }
