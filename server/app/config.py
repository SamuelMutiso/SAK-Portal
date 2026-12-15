import os
import tempfile
from datetime import timedelta


def database_url():
    url = os.getenv("DATABASE_URL", "sqlite:///success_academy.db")
    if url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql://", 1)
    return url


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret")
    SQLALCHEMY_DATABASE_URI = database_url()
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {"pool_pre_ping": True}
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-jwt-secret")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=1)
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=7)
    CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    CORS_MAX_AGE = 7200
    RATELIMIT_STORAGE_URI = os.getenv("REDIS_URL", "memory://")
    RATELIMIT_DEFAULT = "200 per minute"
    DEMO_MODE = os.getenv("DEMO_MODE") == "1"
    BCRYPT_LOG_ROUNDS = int(os.getenv("BCRYPT_LOG_ROUNDS", "10" if DEMO_MODE else "12"))
    SHOW_RESET_CODES = DEMO_MODE and not os.getenv("RENDER")
    PROXY_HOPS = int(os.getenv("PROXY_HOPS", "1"))
    REQUIRE_2FA_ROLES = tuple(role.strip() for role in os.getenv("REQUIRE_2FA_ROLES", "").split(",") if role.strip())
    MPESA_ALLOWED_PHONES = tuple(phone.strip() for phone in os.getenv("MPESA_ALLOWED_PHONES", "").split(",") if phone.strip())
    SMS_USERNAME = os.getenv("AT_USERNAME", "sandbox")
    SMS_API_KEY = os.getenv("AT_API_KEY", "")
    SMS_SENDER_ID = os.getenv("AT_SENDER_ID", "")
    TEXTBEE_API_KEY = os.getenv("TEXTBEE_API_KEY", "")
    TEXTBEE_DEVICE_ID = os.getenv("TEXTBEE_DEVICE_ID", "")
    SMS_LIVE_PHONES = os.getenv("SMS_LIVE_PHONES", "")
    SMS_DAILY_LIMIT = int(os.getenv("SMS_DAILY_LIMIT", "50"))
    SCHOOL_PAYBILL = os.getenv("SCHOOL_PAYBILL", "")
    PAYBILL_SIMULATION = os.getenv("PAYBILL_SIMULATION", "1") == "1"
    BUS_PRACTICE = os.getenv("BUS_PRACTICE", "1") == "1"
    PORTAL_URL = os.getenv("PORTAL_URL", CORS_ORIGINS[0]).rstrip("/")
    MPESA_ENV = os.getenv("MPESA_ENV", "sandbox")
    MPESA_CONSUMER_KEY = os.getenv("MPESA_CONSUMER_KEY", "")
    MPESA_CONSUMER_SECRET = os.getenv("MPESA_CONSUMER_SECRET", "")
    MPESA_SHORTCODE = os.getenv("MPESA_SHORTCODE", "174379")
    MPESA_PASSKEY = os.getenv("MPESA_PASSKEY", "")
    MPESA_CALLBACK_URL = os.getenv("MPESA_CALLBACK_URL", "")
    AI_API_KEY = os.getenv("AI_API_KEY", "")
    AI_BASE_URL = os.getenv("AI_BASE_URL", "https://api.groq.com/openai/v1")
    AI_MODEL = os.getenv("AI_MODEL", "openai/gpt-oss-120b")
    AI_REASONING_EFFORT = os.getenv("AI_REASONING_EFFORT", "medium")
    UPLOAD_FOLDER = os.getenv("UPLOAD_FOLDER", os.path.join(os.getcwd(), "instance", "uploads"))
    MAX_CONTENT_LENGTH = 5 * 1024 * 1024
    MAIL_SERVER = os.getenv("MAIL_SERVER", "smtp.gmail.com")
    MAIL_PORT = int(os.getenv("MAIL_PORT", "587"))
    MAIL_USE_TLS = True
    MAIL_USERNAME = os.getenv("MAIL_USERNAME")
    MAIL_PASSWORD = os.getenv("MAIL_PASSWORD")
    MAIL_DEFAULT_SENDER = os.getenv("MAIL_USERNAME")


class TestConfig(Config):
    TESTING = True
    BCRYPT_LOG_ROUNDS = 4
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    SQLALCHEMY_ENGINE_OPTIONS = {}
    JWT_SECRET_KEY = "test-jwt-secret-key-that-is-long-enough"
    RATELIMIT_ENABLED = False
    DEMO_MODE = False
    SHOW_RESET_CODES = False
    RATELIMIT_STORAGE_URI = "memory://"
    AI_API_KEY = os.getenv("AI_API_KEY", "")
    AI_BASE_URL = os.getenv("AI_BASE_URL", "https://api.groq.com/openai/v1")
    AI_MODEL = os.getenv("AI_MODEL", "openai/gpt-oss-120b")
    AI_REASONING_EFFORT = os.getenv("AI_REASONING_EFFORT", "medium")
    UPLOAD_FOLDER = os.path.join(tempfile.gettempdir(), "sak-test-uploads")
