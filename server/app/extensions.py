from flask import request
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from flask_jwt_extended import JWTManager, get_jwt_identity, verify_jwt_in_request
from flask_limiter import Limiter
from flask_mail import Mail
from flask_migrate import Migrate
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()
migrate = Migrate()
bcrypt = Bcrypt()
jwt = JWTManager()
cors = CORS()
mail = Mail()


def visitor_address():
    return request.remote_addr or "unknown"


def visitor():
    try:
        verify_jwt_in_request(optional=True)
        identity = get_jwt_identity()
    except Exception:
        identity = None
    return f"user:{identity}" if identity else visitor_address()


def account_at_address():
    data = request.get_json(silent=True)
    account = str(data.get("email", "")).strip().lower()[:120] if isinstance(data, dict) else ""
    return f"{visitor_address()}:{account}"


limiter = Limiter(key_func=visitor)
