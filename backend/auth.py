# Copyright 2026 Muhammad Salman Khan
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#     http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.

"""
Firebase authentication helpers.
Falls back to a local demo user when Firebase is not configured.
"""
import os
import json
from functools import lru_cache
from pathlib import Path

from fastapi import HTTPException, Header, Depends


# ---------- Local / demo mode ----------
_LOCAL_USER = {
    "uid": "local-user",
    "email": "demo@retrievai.local",
    "name": "Local User",
}


def _firebase_available() -> bool:
    """Check if Firebase credentials are configured."""
    if os.getenv("FIREBASE_CREDENTIALS_JSON"):
        return True
    if os.getenv("FIREBASE_CREDENTIALS"):
        return True
    # Check for default file
    default_path = Path(__file__).parent.parent / "firebase-credentials.json"
    return default_path.exists()


# Only import firebase_admin if needed
_firebase_app = None
_firebase_initialized = False


def _get_firebase_app():
    global _firebase_app, _firebase_initialized
    if _firebase_initialized:
        return _firebase_app
    _firebase_initialized = True

    if not _firebase_available():
        print("ℹ️  Firebase not configured — running in local auth mode")
        _firebase_app = None
        return None

    try:
        import firebase_admin
        from firebase_admin import credentials

        # Priority 1: JSON string from env
        json_str = os.getenv("FIREBASE_CREDENTIALS_JSON")
        if json_str:
            cred_dict = json.loads(json_str)
            cred = credentials.Certificate(cred_dict)
            _firebase_app = firebase_admin.initialize_app(cred)
            return _firebase_app

        # Priority 2: File path
        cred_path = os.getenv("FIREBASE_CREDENTIALS", "")
        if not cred_path:
            default_path = Path(__file__).parent.parent / "firebase-credentials.json"
            cred_path = str(default_path)

        if Path(cred_path).exists():
            cred = credentials.Certificate(cred_path)
            _firebase_app = firebase_admin.initialize_app(cred)
            return _firebase_app

        print("⚠️  Firebase credentials file not found — running in local auth mode")
        _firebase_app = None
        return None

    except Exception as exc:
        print(f"⚠️  Firebase init failed: {exc} — running in local auth mode")
        _firebase_app = None
        return None


def verify_token(authorization: str = Header(None)):
    """FastAPI dependency to validate Firebase ID token and return user info.
    Falls back to local demo user when Firebase is not configured."""

    app = _get_firebase_app()

    # No Firebase → use local user
    if app is None:
        return dict(_LOCAL_USER)

    # Firebase is configured — require proper auth
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authorization header missing or invalid")

    token = authorization.split(" ", 1)[1]

    try:
        from firebase_admin import auth as fb_auth
        decoded = fb_auth.verify_id_token(token, app=app, check_revoked=True)
    except Exception as exc:
        raise HTTPException(status_code=401, detail=f"Invalid token: {exc}") from exc

    return {
        "uid": decoded.get("uid"),
        "email": decoded.get("email"),
        "name": decoded.get("name", decoded.get("email", ""))
    }


def get_current_user(user=Depends(verify_token)):
    """Shim for FastAPI dependency naming."""
    return user