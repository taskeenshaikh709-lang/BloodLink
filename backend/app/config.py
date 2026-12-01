import os
from datetime import timedelta


def _normalize_database_url(url: str) -> str:
    if not url:
        return 'sqlite:///bloodlink_dev.db'
    if url.startswith('postgres://'):
        return url.replace('postgres://', 'postgresql+psycopg://', 1)
    if url.startswith('postgresql://'):
        return url.replace('postgresql://', 'postgresql+psycopg://', 1)
    if url.startswith('postgresql+psycopg2://'):
        return url.replace('postgresql+psycopg2://', 'postgresql+psycopg://', 1)
    return url


DEFAULT_CORS_ORIGINS = [
    'https://bloodlink-eta-rouge.vercel.app',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'http://127.0.0.1:4173',
]


def _parse_cors_origins(raw: str):
    origins = list(DEFAULT_CORS_ORIGINS)
    if raw and raw.strip() != '*':
        for origin in raw.split(','):
            cleaned = origin.strip().rstrip('/')
            if cleaned and cleaned != '*' and cleaned not in origins:
                origins.append(cleaned)
    return origins


class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'dev-only-secret-key-change-in-production-64bytes-long-token!')
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', SECRET_KEY)
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=int(os.environ.get('JWT_EXPIRES_HOURS', '24')))
    SQLALCHEMY_DATABASE_URI = _normalize_database_url(os.environ.get('DATABASE_URL', ''))
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    CORS_ORIGINS = _parse_cors_origins(os.environ.get('CORS_ORIGINS', ''))
    STALE_INVENTORY_HOURS = int(os.environ.get('STALE_INVENTORY_HOURS', '6'))
    ENABLE_DEMO_SWITCH = os.environ.get('ENABLE_DEMO_SWITCH', 'true').lower() == 'true'


class DevelopmentConfig(Config):
    DEBUG = True


class TestingConfig(Config):
    TESTING = True
    SECRET_KEY = 'testing-secret-key-at-least-32-bytes-long-for-hs256-signing'
    JWT_SECRET_KEY = SECRET_KEY
    SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'
    ENABLE_DEMO_SWITCH = True


class ProductionConfig(Config):
    DEBUG = False
    ENABLE_DEMO_SWITCH = os.environ.get('ENABLE_DEMO_SWITCH', 'false').lower() == 'true'
    if not Config.SQLALCHEMY_DATABASE_URI.startswith('sqlite:'):
        SQLALCHEMY_ENGINE_OPTIONS = {
            'pool_pre_ping': True,
            'pool_recycle': 300,
        }
