import re
from app.models.request import BloodGroup, BloodComponent

EMAIL_REGEX = re.compile(r'^[^@\s]+@[^@\s]+\.[^@\s]+$')


def is_valid_email(email: str) -> bool:
    return bool(email and EMAIL_REGEX.match(email.strip().lower()))


def is_valid_password(password: str) -> bool:
    return bool(password and len(password) >= 6)


def is_valid_blood_group(blood_group: str) -> bool:
    return blood_group in BloodGroup.ALL


def is_valid_component(component: str) -> bool:
    return component in BloodComponent.ALL


def mask_phone(phone: str) -> str:
    cleaned = (phone or '').strip()
    if not cleaned:
        return '+91 98••••••••'
    digits = re.sub(r'\D', '', cleaned)
    if len(digits) < 6:
        return '+91 98••••••••'
    return f"{cleaned[:4]}••••{cleaned[-2:]}"
