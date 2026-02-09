from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File, Form, BackgroundTasks, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import hashlib
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
import shutil
import aiofiles
import zipfile
import json
import asyncio
import httpx
import pyotp
import qrcode
import io
import base64
import secrets
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'softzone-secret-key-2024')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 24

# Directories
UPLOAD_DIR = ROOT_DIR / 'uploads'
UPLOAD_DIR.mkdir(exist_ok=True)

BACKUP_DIR = ROOT_DIR / 'backups'
BACKUP_DIR.mkdir(exist_ok=True)

UPDATE_DIR = ROOT_DIR / 'updates'
UPDATE_DIR.mkdir(exist_ok=True)

# Create the main app
app = FastAPI(title="Clodex API", version="1.1.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ============ Models ============

class AdminLogin(BaseModel):
    email: EmailStr
    password: str
    remember_device: bool = False
    device_token: Optional[str] = None

class AdminLoginStep2(BaseModel):
    email: EmailStr
    otp_code: str
    method: str  # 'email' or 'totp'
    remember_device: bool = False

class AdminResponse(BaseModel):
    id: str
    name: str
    email: str
    role: str = "admin"
    permissions: List[str] = []
    two_fa_enabled: bool = False
    two_fa_methods: List[str] = []

class TokenResponse(BaseModel):
    token: str
    admin: AdminResponse
    device_token: Optional[str] = None

class TwoFARequired(BaseModel):
    requires_2fa: bool = True
    methods: List[str]
    email_hint: str

# ============ User/Staff Management Models ============

# Available roles and their default permissions
ROLES = {
    "super_admin": {
        "name": "Super Admin",
        "description": "Full access to everything",
        "permissions": ["*"]  # All permissions
    },
    "admin": {
        "name": "Admin", 
        "description": "Full access except user management",
        "permissions": [
            "software.view", "software.create", "software.edit", "software.delete",
            "categories.view", "categories.create", "categories.edit", "categories.delete",
            "comments.view", "comments.moderate",
            "requests.view", "requests.manage",
            "ads.view", "ads.create", "ads.edit", "ads.delete",
            "system.view", "system.manage",
            "settings.view", "settings.edit",
            "analytics.view"
        ]
    },
    "editor": {
        "name": "Editor",
        "description": "Can manage software and content",
        "permissions": [
            "software.view", "software.create", "software.edit",
            "categories.view",
            "comments.view", "comments.moderate",
            "requests.view",
            "analytics.view"
        ]
    },
    "moderator": {
        "name": "Moderator",
        "description": "Can moderate comments and requests",
        "permissions": [
            "software.view",
            "categories.view", 
            "comments.view", "comments.moderate",
            "requests.view", "requests.manage"
        ]
    },
    "viewer": {
        "name": "Viewer",
        "description": "Read-only access",
        "permissions": [
            "software.view",
            "categories.view",
            "comments.view",
            "requests.view",
            "ads.view",
            "analytics.view"
        ]
    }
}

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = "editor"
    custom_permissions: Optional[List[str]] = None
    is_active: bool = True

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    role: Optional[str] = None
    custom_permissions: Optional[List[str]] = None
    is_active: Optional[bool] = None

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    email: str
    role: str
    permissions: List[str]
    is_active: bool
    two_fa_enabled: bool = False
    created_at: str
    last_login: Optional[str] = None

# ============ Site Settings Models ============

class SiteSettingsUpdate(BaseModel):
    site_name: Optional[str] = None
    site_description: Optional[str] = None
    site_logo: Optional[str] = None
    site_favicon: Optional[str] = None
    contact_email: Optional[str] = None
    social_twitter: Optional[str] = None
    social_facebook: Optional[str] = None
    social_github: Optional[str] = None
    seo_keywords: Optional[str] = None
    seo_author: Optional[str] = None
    google_analytics_id: Optional[str] = None
    footer_text: Optional[str] = None

class SecuritySettingsUpdate(BaseModel):
    two_fa_required_for_login: bool = False
    two_fa_required_for_sensitive: bool = True
    session_timeout_hours: int = 24
    max_login_attempts: int = 5

class AIProviderConfig(BaseModel):
    provider: str  # 'emergent', 'openai', 'anthropic', 'google'
    model: str
    api_key: Optional[str] = None  # None means use Emergent key
    enabled: bool = True

class AISettingsUpdate(BaseModel):
    enabled: bool
    default_provider: str = "emergent"
    providers: List[AIProviderConfig] = []

class TwoFASetup(BaseModel):
    method: str  # 'totp' or 'email'
    
class TwoFAVerify(BaseModel):
    method: str
    code: str

class DownloadLink(BaseModel):
    name: str
    url: str
    type: str = "direct"
    size: str = ""

class SoftwareCreate(BaseModel):
    name: str
    slug: str
    description: str
    long_description: Optional[str] = ""
    category: str
    category_name: str
    version: str
    size: str
    image: Optional[str] = ""
    gallery: Optional[List[str]] = []
    download_links: List[DownloadLink] = []
    torrent_magnet: Optional[str] = ""
    requirements: List[str] = []
    license: Optional[str] = "Free"
    os: Optional[str] = "Windows"
    file_name: Optional[str] = ""
    tags: Optional[List[str]] = []
    featured: Optional[bool] = False

class SoftwareUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    long_description: Optional[str] = None
    category: Optional[str] = None
    category_name: Optional[str] = None
    version: Optional[str] = None
    size: Optional[str] = None
    image: Optional[str] = None
    gallery: Optional[List[str]] = None
    download_links: Optional[List[DownloadLink]] = None
    torrent_magnet: Optional[str] = None
    requirements: Optional[List[str]] = None
    license: Optional[str] = None
    os: Optional[str] = None
    file_name: Optional[str] = None
    tags: Optional[List[str]] = None
    featured: Optional[bool] = None

class SoftwareResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    slug: str
    description: str
    long_description: str = ""
    category: str
    category_name: str
    version: str
    size: str
    image: str = ""
    gallery: List[str] = []
    download_links: List[dict] = []
    requirements: List[str] = []
    downloads: int = 0
    license: str = "Free"
    os: str = "Windows"
    file_name: str = ""
    tags: List[str] = []
    featured: bool = False
    torrent_magnet: str = ""
    average_rating: float = 0.0
    rating_count: int = 0
    created_at: str
    updated_at: Optional[str] = None
    version_history: List[dict] = []

class CommentCreate(BaseModel):
    software_id: str
    name: str
    content: str

class CommentResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    software_id: str
    name: str
    content: str
    status: str = "pending"
    created_at: str

class CategoryCreate(BaseModel):
    name: str
    slug: str
    icon: str

class CategoryResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    slug: str
    icon: str
    count: int = 0

# ============ Rating Models ============

class RatingCreate(BaseModel):
    software_id: str
    rating: int  # 1-5 stars
    user_name: Optional[str] = None

class RatingResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    software_id: str
    rating: int
    user_name: str
    ip_hash: str
    created_at: str

# ============ Analytics Models ============

class ActivityLog(BaseModel):
    """Model for tracking user activities"""
    action: str  # 'create', 'update', 'delete', 'login', 'logout', etc.
    resource_type: str  # 'software', 'category', 'comment', 'user', etc.
    resource_id: Optional[str] = None
    resource_name: Optional[str] = None
    details: Optional[str] = None

class ActivityLogResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    admin_id: str
    admin_name: str
    admin_email: str
    action: str
    resource_type: str
    resource_id: Optional[str] = None
    resource_name: Optional[str] = None
    details: Optional[str] = None
    ip_address: Optional[str] = None
    timestamp: str

class VisitorTrack(BaseModel):
    page: str
    referrer: Optional[str] = None
    user_agent: Optional[str] = None

class DownloadTrack(BaseModel):
    software_id: str
    link_index: int = 0

class AnalyticsResponse(BaseModel):
    total_visitors: int
    total_page_views: int
    total_downloads: int
    visitors_today: int
    downloads_today: int
    top_countries: List[dict]
    top_referrers: List[dict]
    top_software: List[dict]
    daily_visitors: List[dict]
    daily_downloads: List[dict]

class AdCreate(BaseModel):
    name: str
    type: str  # 'banner' or 'adsense'
    position: str  # 'header_banner', 'sidebar_top', 'sidebar_bottom', 'in_content', 'footer_banner'
    image_url: Optional[str] = None
    link: Optional[str] = None
    adsense_code: Optional[str] = None
    enabled: bool = True

class AdResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    type: str
    position: str
    image_url: Optional[str] = None
    link: Optional[str] = None
    adsense_code: Optional[str] = None
    enabled: bool = True
    created_at: str

class AIGenerateRequest(BaseModel):
    software_name: str
    category: str
    features: Optional[str] = ""
    language: str = "en"

class VersionHistoryItem(BaseModel):
    version: str
    size: str
    file_name: str = ""
    download_links: List[DownloadLink] = []
    changelog: str = ""
    release_date: str

class NewVersionCreate(BaseModel):
    version: str
    size: str
    file_name: str = ""
    download_links: List[DownloadLink] = []
    changelog: str = ""
    torrent_magnet: str = ""

# ============ Storage Server Models ============

class StorageServerCreate(BaseModel):
    name: str
    type: str  # 's3', 'ftp', 'sftp', 'webdav', 'custom_api'
    endpoint: str
    access_key: Optional[str] = None
    secret_key: Optional[str] = None
    bucket: Optional[str] = None
    port: Optional[int] = None
    base_path: Optional[str] = "/"
    is_default: bool = False
    extra_config: Optional[Dict[str, Any]] = {}

class StorageServerResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    type: str
    endpoint: str
    bucket: Optional[str] = None
    base_path: str = "/"
    is_default: bool = False
    status: str = "active"
    last_check: Optional[str] = None
    created_at: str

# ============ Site Update Models ============

class BackupResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    size: str
    type: str  # 'manual', 'auto_before_update', 'scheduled'
    status: str  # 'completed', 'failed', 'in_progress'
    file_path: str
    created_at: str
    notes: Optional[str] = ""

class SiteUpdateCreate(BaseModel):
    version: str
    changelog: str = ""
    notes: str = ""

class SiteUpdateResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    version: str
    previous_version: str
    changelog: str = ""
    notes: str = ""
    backup_id: Optional[str] = None
    status: str  # 'pending', 'in_progress', 'completed', 'failed', 'rolled_back'
    created_at: str
    applied_at: Optional[str] = None

class StatsResponse(BaseModel):
    total_software: int
    total_downloads: int
    total_categories: int
    total_comments: int
    pending_comments: int
    total_ads: int
    active_ads: int
    total_requests: int = 0
    pending_requests: int = 0
    total_apks: int = 0
    total_apk_downloads: int = 0
    total_app_categories: int = 0

# ============ Software Request Models ============

class SoftwareRequestCreate(BaseModel):
    software_name: str
    requester_name: Optional[str] = ""
    email: Optional[str] = ""
    description: Optional[str] = ""
    official_url: Optional[str] = ""

class SoftwareRequestResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    software_name: str
    requester_name: str = ""
    email: str = ""
    description: str = ""
    official_url: str = ""
    status: str = "pending"  # pending, approved, rejected, completed
    created_at: str
    notes: str = ""

# ============ APK/Android App Models ============

class APKCreate(BaseModel):
    name: str
    slug: str
    description: str
    long_description: Optional[str] = ""
    category: str
    category_name: str
    package_name: str
    version: str
    version_code: Optional[str] = ""
    size: str
    image: Optional[str] = ""
    gallery: Optional[List[str]] = []
    download_links: List[DownloadLink] = []
    developer: Optional[str] = ""
    min_android: Optional[str] = "5.0"
    permissions: Optional[List[str]] = []
    whats_new: Optional[str] = ""
    file_name: Optional[str] = ""
    tags: Optional[List[str]] = []
    featured: Optional[bool] = False

class APKUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    long_description: Optional[str] = None
    category: Optional[str] = None
    category_name: Optional[str] = None
    package_name: Optional[str] = None
    version: Optional[str] = None
    version_code: Optional[str] = None
    size: Optional[str] = None
    image: Optional[str] = None
    gallery: Optional[List[str]] = None
    download_links: Optional[List[DownloadLink]] = None
    developer: Optional[str] = None
    min_android: Optional[str] = None
    permissions: Optional[List[str]] = None
    whats_new: Optional[str] = None
    file_name: Optional[str] = None
    tags: Optional[List[str]] = None
    featured: Optional[bool] = None

class APKResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    slug: str
    description: str
    long_description: str = ""
    category: str
    category_name: str
    package_name: str
    version: str
    version_code: str = ""
    size: str
    image: str = ""
    gallery: List[str] = []
    download_links: List[dict] = []
    developer: str = ""
    min_android: str = "5.0"
    permissions: List[str] = []
    whats_new: str = ""
    downloads: int = 0
    file_name: str = ""
    tags: List[str] = []
    featured: bool = False
    average_rating: float = 0.0
    rating_count: int = 0
    created_at: str
    updated_at: Optional[str] = None
    version_history: List[dict] = []

class AppCategoryCreate(BaseModel):
    name: str
    slug: str
    icon: str

class AppCategoryResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    slug: str
    icon: str
    count: int = 0

# ============ Helper Functions ============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(admin_id: str, hours: int = JWT_EXPIRATION_HOURS) -> str:
    payload = {
        'admin_id': admin_id,
        'exp': datetime.now(timezone.utc) + timedelta(hours=hours)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def create_device_token() -> str:
    """Create a unique device token for 'remember me' functionality"""
    return secrets.token_urlsafe(32)

def generate_totp_secret() -> str:
    """Generate a new TOTP secret for 2FA"""
    return pyotp.random_base32()

def verify_totp(secret: str, code: str) -> bool:
    """Verify a TOTP code"""
    totp = pyotp.TOTP(secret)
    return totp.verify(code)

def generate_totp_qr(secret: str, email: str, issuer: str = "Clodex") -> str:
    """Generate QR code for TOTP setup as base64"""
    totp = pyotp.TOTP(secret)
    uri = totp.provisioning_uri(name=email, issuer_name=issuer)
    
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(uri)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    
    buffer = io.BytesIO()
    img.save(buffer, format='PNG')
    buffer.seek(0)
    return base64.b64encode(buffer.getvalue()).decode()

def generate_email_otp() -> str:
    """Generate a 6-digit OTP for email verification"""
    return ''.join([str(secrets.randbelow(10)) for _ in range(6)])

async def send_otp_email(email: str, otp: str):
    """Send OTP via email (placeholder - configure SMTP in production)"""
    # Store OTP in database with expiry
    await db.otp_codes.update_one(
        {"email": email},
        {"$set": {
            "code": otp,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "expires_at": (datetime.now(timezone.utc) + timedelta(minutes=10)).isoformat()
        }},
        upsert=True
    )
    
    # Get SMTP settings from site_settings
    settings = await db.site_settings.find_one({"type": "email"}, {"_id": 0})
    if settings and settings.get("smtp_host"):
        try:
            msg = MIMEMultipart()
            msg['From'] = settings.get('smtp_from', 'noreply@clodex.net')
            msg['To'] = email
            msg['Subject'] = 'Clodex Admin - Your Verification Code'
            
            body = f"""
            <html>
            <body style="font-family: Arial, sans-serif; padding: 20px;">
                <h2>Your Verification Code</h2>
                <p>Use this code to complete your login:</p>
                <h1 style="color: #2563EB; font-size: 32px; letter-spacing: 5px;">{otp}</h1>
                <p>This code expires in 10 minutes.</p>
                <p style="color: #666;">If you didn't request this code, please ignore this email.</p>
            </body>
            </html>
            """
            msg.attach(MIMEText(body, 'html'))
            
            with smtplib.SMTP(settings['smtp_host'], settings.get('smtp_port', 587)) as server:
                server.starttls()
                if settings.get('smtp_user') and settings.get('smtp_pass'):
                    server.login(settings['smtp_user'], settings['smtp_pass'])
                server.send_message(msg)
            logger.info(f"OTP email sent to {email}")
        except Exception as e:
            logger.error(f"Failed to send email: {e}")
    else:
        # Log OTP for development (remove in production)
        logger.info(f"[DEV] OTP for {email}: {otp}")
    
    return True

async def verify_email_otp(email: str, code: str) -> bool:
    """Verify email OTP"""
    otp_record = await db.otp_codes.find_one({"email": email}, {"_id": 0})
    if not otp_record:
        return False
    
    # Check if expired
    expires_at = datetime.fromisoformat(otp_record['expires_at'].replace('Z', '+00:00'))
    if datetime.now(timezone.utc) > expires_at:
        await db.otp_codes.delete_one({"email": email})
        return False
    
    if otp_record['code'] == code:
        await db.otp_codes.delete_one({"email": email})
        return True
    return False

def get_user_permissions(user: dict) -> List[str]:
    """Get effective permissions for a user based on role and custom permissions"""
    role = user.get("role", "viewer")
    
    # Super admin has all permissions
    if role == "super_admin":
        return ["*"]
    
    # Get base permissions from role
    role_data = ROLES.get(role, ROLES["viewer"])
    permissions = list(role_data.get("permissions", []))
    
    # Add custom permissions if any
    custom = user.get("custom_permissions", [])
    if custom:
        for perm in custom:
            if perm not in permissions:
                permissions.append(perm)
    
    return permissions

def has_permission(user: dict, required_permission: str) -> bool:
    """Check if user has a specific permission"""
    permissions = get_user_permissions(user)
    
    # Super admin check
    if "*" in permissions:
        return True
    
    # Direct permission check
    if required_permission in permissions:
        return True
    
    # Wildcard check (e.g., "software.*" matches "software.create")
    permission_parts = required_permission.split(".")
    if len(permission_parts) == 2:
        category_wildcard = f"{permission_parts[0]}.*"
        if category_wildcard in permissions:
            return True
    
    return False

def require_permission(permission: str):
    """Dependency to check for specific permission"""
    async def permission_checker(admin = Depends(get_current_admin)):
        if not has_permission(admin, permission):
            raise HTTPException(
                status_code=403, 
                detail=f"Permission denied. Required: {permission}"
            )
        return admin
    return permission_checker

async def log_activity(
    admin: dict,
    action: str,
    resource_type: str,
    resource_id: str = None,
    resource_name: str = None,
    details: str = None,
    ip_address: str = None
):
    """Log admin activity to database"""
    try:
        activity = {
            "id": str(uuid.uuid4()),
            "admin_id": admin.get("id"),
            "admin_name": admin.get("name"),
            "admin_email": admin.get("email"),
            "action": action,
            "resource_type": resource_type,
            "resource_id": resource_id,
            "resource_name": resource_name,
            "details": details,
            "ip_address": ip_address,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        await db.activity_logs.insert_one(activity)
    except Exception as e:
        logger.error(f"Failed to log activity: {e}")

async def get_current_admin(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        admin_id = payload.get('admin_id')
        if not admin_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        admin = await db.admins.find_one({"id": admin_id}, {"_id": 0, "password": 0, "totp_secret": 0})
        if not admin:
            raise HTTPException(status_code=401, detail="Admin not found")
        
        # Check if user is active
        if not admin.get("is_active", True):
            raise HTTPException(status_code=403, detail="Account is deactivated")
        
        # Add computed permissions
        admin["permissions"] = get_user_permissions(admin)
        
        return admin
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def verify_sensitive_access(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Check if user has verified 2FA for sensitive operations"""
    admin = await get_current_admin(credentials)
    
    # Check if sensitive 2FA is required
    security_settings = await db.site_settings.find_one({"type": "security"}, {"_id": 0})
    if security_settings and security_settings.get("two_fa_required_for_sensitive", True):
        # Check if admin has 2FA enabled
        if admin.get("two_fa_enabled"):
            # Check for recent verification (within last 30 minutes)
            payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
            if not payload.get("sensitive_verified"):
                raise HTTPException(
                    status_code=403, 
                    detail="2FA verification required for this action"
                )
    return admin

# ============ Admin Routes ============

@api_router.post("/admin/login")
async def admin_login(data: AdminLogin):
    """Step 1: Verify credentials, check if 2FA is needed"""
    admin = await db.admins.find_one({"email": data.email}, {"_id": 0})
    if not admin:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(data.password, admin['password']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Check if device is remembered
    if data.device_token and data.remember_device:
        trusted_device = await db.trusted_devices.find_one({
            "admin_id": admin['id'],
            "device_token": data.device_token
        }, {"_id": 0})
        if trusted_device:
            # Device is trusted, skip 2FA
            token = create_token(admin['id'])
            admin_response = {k: v for k, v in admin.items() if k not in ['password', 'totp_secret', 'totp_secret_pending']}
            admin_response['permissions'] = get_user_permissions(admin)
            return TokenResponse(
                token=token, 
                admin=AdminResponse(**admin_response),
                device_token=data.device_token
            )
    
    # Check if 2FA is enabled for this admin
    if admin.get("two_fa_enabled") and admin.get("two_fa_methods"):
        # Send email OTP if email method is enabled
        if "email" in admin.get("two_fa_methods", []):
            otp = generate_email_otp()
            await send_otp_email(admin['email'], otp)
        
        # Return 2FA required response
        email_hint = admin['email'][:3] + "***@" + admin['email'].split('@')[1]
        return TwoFARequired(
            requires_2fa=True,
            methods=admin.get("two_fa_methods", []),
            email_hint=email_hint
        )
    
    # No 2FA, return token directly
    token = create_token(admin['id'])
    admin_response = {k: v for k, v in admin.items() if k not in ['password', 'totp_secret', 'totp_secret_pending']}
    # Add permissions based on role
    admin_response['permissions'] = get_user_permissions(admin)
    
    # Log login activity
    await log_activity(admin, "login", "auth", admin['id'], admin['name'], "User logged in")
    
    return TokenResponse(token=token, admin=AdminResponse(**admin_response))

@api_router.post("/admin/login/verify-2fa")
async def verify_2fa_login(data: AdminLoginStep2):
    """Step 2: Verify 2FA code and complete login"""
    admin = await db.admins.find_one({"email": data.email}, {"_id": 0})
    if not admin:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Verify the code based on method
    verified = False
    if data.method == "totp":
        if admin.get("totp_secret"):
            verified = verify_totp(admin['totp_secret'], data.otp_code)
    elif data.method == "email":
        verified = await verify_email_otp(data.email, data.otp_code)
    
    if not verified:
        raise HTTPException(status_code=401, detail="Invalid verification code")
    
    # Generate device token if remember_device is true
    device_token = None
    if data.remember_device:
        device_token = create_device_token()
        await db.trusted_devices.insert_one({
            "admin_id": admin['id'],
            "device_token": device_token,
            "created_at": datetime.now(timezone.utc).isoformat()
        })
    
    token = create_token(admin['id'])
    admin_response = {k: v for k, v in admin.items() if k not in ['password', 'totp_secret', 'totp_secret_pending']}
    admin_response['permissions'] = get_user_permissions(admin)
    
    return TokenResponse(
        token=token, 
        admin=AdminResponse(**admin_response),
        device_token=device_token
    )

@api_router.post("/admin/resend-otp")
async def resend_otp(email: EmailStr):
    """Resend OTP to email"""
    admin = await db.admins.find_one({"email": email}, {"_id": 0})
    if not admin or "email" not in admin.get("two_fa_methods", []):
        raise HTTPException(status_code=400, detail="Invalid request")
    
    otp = generate_email_otp()
    await send_otp_email(email, otp)
    return {"message": "OTP sent"}

@api_router.post("/admin/sensitive-verify")
async def verify_sensitive_operation(data: TwoFAVerify, admin = Depends(get_current_admin)):
    """Verify 2FA for sensitive operations (backup, updates)"""
    admin_full = await db.admins.find_one({"id": admin['id']}, {"_id": 0})
    
    verified = False
    if data.method == "totp":
        if admin_full.get("totp_secret"):
            verified = verify_totp(admin_full['totp_secret'], data.code)
    elif data.method == "email":
        verified = await verify_email_otp(admin_full['email'], data.code)
    
    if not verified:
        raise HTTPException(status_code=401, detail="Invalid verification code")
    
    # Create a new token with sensitive_verified flag
    payload = {
        'admin_id': admin['id'],
        'sensitive_verified': True,
        'exp': datetime.now(timezone.utc) + timedelta(minutes=30)
    }
    sensitive_token = jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)
    
    return {"sensitive_token": sensitive_token, "expires_in": 1800}

@api_router.get("/admin/stats", response_model=StatsResponse)
async def get_admin_stats(admin = Depends(get_current_admin)):
    total_software = await db.software.count_documents({})
    total_comments = await db.comments.count_documents({})
    pending_comments = await db.comments.count_documents({"status": "pending"})
    total_categories = await db.categories.count_documents({})
    total_ads = await db.ads.count_documents({})
    active_ads = await db.ads.count_documents({"enabled": True})
    total_requests = await db.software_requests.count_documents({})
    pending_requests = await db.software_requests.count_documents({"status": "pending"})
    
    # APK stats
    total_apks = await db.apks.count_documents({})
    total_app_categories = await db.app_categories.count_documents({})
    
    # Calculate total downloads
    pipeline = [{"$group": {"_id": None, "total": {"$sum": "$downloads"}}}]
    result = await db.software.aggregate(pipeline).to_list(1)
    total_downloads = result[0]['total'] if result else 0
    
    # Calculate total APK downloads
    apk_pipeline = [{"$group": {"_id": None, "total": {"$sum": "$downloads"}}}]
    apk_result = await db.apks.aggregate(apk_pipeline).to_list(1)
    total_apk_downloads = apk_result[0]['total'] if apk_result else 0
    
    return StatsResponse(
        total_software=total_software,
        total_downloads=total_downloads,
        total_categories=total_categories,
        total_comments=total_comments,
        pending_comments=pending_comments,
        total_ads=total_ads,
        active_ads=active_ads,
        total_requests=total_requests,
        pending_requests=pending_requests,
        total_apks=total_apks,
        total_apk_downloads=total_apk_downloads,
        total_app_categories=total_app_categories
    )

# ============ Software Routes ============

@api_router.get("/software", response_model=List[SoftwareResponse])
async def get_all_software(category: Optional[str] = None, search: Optional[str] = None, featured: Optional[bool] = None):
    query = {}
    if category:
        query["category"] = category
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    if featured is not None:
        query["featured"] = featured
    
    software_list = await db.software.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    return [SoftwareResponse(**s) for s in software_list]

@api_router.get("/software/{slug}", response_model=SoftwareResponse)
async def get_software_by_slug(slug: str):
    software = await db.software.find_one({"slug": slug}, {"_id": 0})
    if not software:
        raise HTTPException(status_code=404, detail="Software not found")
    return SoftwareResponse(**software)

@api_router.post("/software/{software_id}/download")
async def increment_download(software_id: str):
    result = await db.software.update_one(
        {"id": software_id},
        {"$inc": {"downloads": 1}}
    )
    return {"success": True}

@api_router.post("/admin/software", response_model=SoftwareResponse)
async def create_software(data: SoftwareCreate, admin = Depends(require_permission("software.create"))):
    software_id = str(uuid.uuid4())
    software = {
        "id": software_id,
        "name": data.name,
        "slug": data.slug,
        "description": data.description,
        "long_description": data.long_description or "",
        "category": data.category,
        "category_name": data.category_name,
        "version": data.version,
        "size": data.size,
        "image": data.image or "",
        "gallery": data.gallery or [],
        "download_links": [link.model_dump() for link in data.download_links],
        "requirements": data.requirements or [],
        "downloads": 0,
        "license": data.license or "Free",
        "os": data.os or "Windows",
        "file_name": data.file_name or "",
        "tags": data.tags or [],
        "featured": data.featured or False,
        "torrent_magnet": data.torrent_magnet or "",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": None
    }
    
    await db.software.insert_one(software)
    
    # Update category count
    await db.categories.update_one(
        {"slug": data.category},
        {"$inc": {"count": 1}}
    )
    
    # Log activity
    await log_activity(admin, "create", "software", software_id, data.name, f"Created software: {data.name}")
    
    return SoftwareResponse(**software)

@api_router.put("/admin/software/{software_id}", response_model=SoftwareResponse)
async def update_software(software_id: str, data: SoftwareUpdate, admin = Depends(require_permission("software.edit"))):
    update_data = {}
    
    for field, value in data.model_dump(exclude_unset=True).items():
        if value is not None:
            if field == 'download_links' and value:
                update_data[field] = [link if isinstance(link, dict) else link.model_dump() for link in value]
            else:
                update_data[field] = value
    
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.software.update_one(
        {"id": software_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Software not found")
    
    software = await db.software.find_one({"id": software_id}, {"_id": 0})
    
    # Log activity
    await log_activity(admin, "update", "software", software_id, software.get("name"), f"Updated software: {software.get('name')}")
    
    return SoftwareResponse(**software)

@api_router.delete("/admin/software/{software_id}")
async def delete_software(software_id: str, admin = Depends(require_permission("software.delete"))):
    software = await db.software.find_one({"id": software_id}, {"_id": 0})
    if not software:
        raise HTTPException(status_code=404, detail="Software not found")
    
    software_name = software.get("name")
    await db.software.delete_one({"id": software_id})
    
    # Update category count
    await db.categories.update_one(
        {"slug": software["category"]},
        {"$inc": {"count": -1}}
    )
    
    # Delete related comments
    await db.comments.delete_many({"software_id": software_id})
    
    # Log activity
    await log_activity(admin, "delete", "software", software_id, software_name, f"Deleted software: {software_name}")
    
    return {"message": "Software deleted"}

# ============ Version Management Routes ============

@api_router.get("/software/{software_id}/versions")
async def get_software_versions(software_id: str):
    """Get version history for a software"""
    software = await db.software.find_one({"id": software_id}, {"_id": 0, "version_history": 1, "version": 1, "size": 1, "download_links": 1, "file_name": 1, "updated_at": 1, "created_at": 1})
    if not software:
        raise HTTPException(status_code=404, detail="Software not found")
    
    # Get version history or create from current version
    version_history = software.get("version_history", [])
    
    # Add current version info
    current_version = {
        "version": software.get("version", "1.0.0"),
        "size": software.get("size", ""),
        "file_name": software.get("file_name", ""),
        "download_links": software.get("download_links", []),
        "changelog": "Current version",
        "release_date": software.get("updated_at") or software.get("created_at", ""),
        "is_current": True
    }
    
    return {
        "current": current_version,
        "history": version_history
    }

@api_router.post("/admin/software/{software_id}/version")
async def add_new_version(software_id: str, data: NewVersionCreate, admin = Depends(require_permission("software.edit"))):
    """Add a new version to existing software"""
    software = await db.software.find_one({"id": software_id}, {"_id": 0})
    if not software:
        raise HTTPException(status_code=404, detail="Software not found")
    
    # Save current version to history
    current_version_entry = {
        "version": software.get("version", "1.0.0"),
        "size": software.get("size", ""),
        "file_name": software.get("file_name", ""),
        "download_links": software.get("download_links", []),
        "torrent_magnet": software.get("torrent_magnet", ""),
        "changelog": "",
        "release_date": software.get("updated_at") or software.get("created_at", "")
    }
    
    # Get existing history or create new
    version_history = software.get("version_history", [])
    version_history.insert(0, current_version_entry)  # Add old version at the beginning
    
    # Update software with new version
    update_data = {
        "version": data.version,
        "size": data.size,
        "file_name": data.file_name or software.get("file_name", ""),
        "download_links": [link.model_dump() for link in data.download_links] if data.download_links else software.get("download_links", []),
        "torrent_magnet": data.torrent_magnet if data.torrent_magnet else software.get("torrent_magnet", ""),
        "version_history": version_history,
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.software.update_one(
        {"id": software_id},
        {"$set": update_data}
    )
    
    # Create update notification record
    update_record = {
        "id": str(uuid.uuid4()),
        "software_id": software_id,
        "software_name": software.get("name", ""),
        "old_version": software.get("version", ""),
        "new_version": data.version,
        "changelog": data.changelog,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.software_updates.insert_one(update_record)
    
    return {
        "message": "New version added successfully",
        "software_id": software_id,
        "new_version": data.version,
        "previous_version": software.get("version", "")
    }

@api_router.get("/admin/updates")
async def get_recent_updates(admin = Depends(get_current_admin)):
    """Get list of recent software updates"""
    updates = await db.software_updates.find({}, {"_id": 0}).sort("created_at", -1).to_list(50)
    return updates

@api_router.get("/updates/recent")
async def get_public_recent_updates():
    """Get recent updates for public display"""
    updates = await db.software_updates.find({}, {"_id": 0}).sort("created_at", -1).to_list(10)
    return updates

# ============ Category Routes ============

@api_router.get("/categories", response_model=List[CategoryResponse])
async def get_all_categories():
    categories = await db.categories.find({}, {"_id": 0}).to_list(50)
    return [CategoryResponse(**c) for c in categories]

@api_router.post("/admin/categories", response_model=CategoryResponse)
async def create_category(data: CategoryCreate, admin = Depends(require_permission("categories.create"))):
    category_id = str(uuid.uuid4())
    category = {
        "id": category_id,
        "name": data.name,
        "slug": data.slug,
        "icon": data.icon,
        "count": 0
    }
    
    await db.categories.insert_one(category)
    return CategoryResponse(**category)

@api_router.put("/admin/categories/{category_id}", response_model=CategoryResponse)
async def update_category(category_id: str, data: CategoryCreate, admin = Depends(require_permission("categories.edit"))):
    result = await db.categories.update_one(
        {"id": category_id},
        {"$set": {"name": data.name, "slug": data.slug, "icon": data.icon}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    
    category = await db.categories.find_one({"id": category_id}, {"_id": 0})
    return CategoryResponse(**category)

@api_router.delete("/admin/categories/{category_id}")
async def delete_category(category_id: str, admin = Depends(require_permission("categories.delete"))):
    result = await db.categories.delete_one({"id": category_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    return {"message": "Category deleted"}

# ============ Comment Routes ============

@api_router.get("/comments/{software_id}", response_model=List[CommentResponse])
async def get_comments(software_id: str):
    # Only return approved comments for public view
    comments = await db.comments.find(
        {"software_id": software_id, "status": "approved"}, 
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    return [CommentResponse(**c) for c in comments]

@api_router.post("/comments", response_model=CommentResponse)
async def create_comment(data: CommentCreate):
    comment_id = str(uuid.uuid4())
    comment = {
        "id": comment_id,
        "software_id": data.software_id,
        "name": data.name,
        "content": data.content,
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.comments.insert_one(comment)
    return CommentResponse(**comment)

@api_router.get("/admin/comments", response_model=List[CommentResponse])
async def get_all_comments(admin = Depends(require_permission("comments.view"))):
    comments = await db.comments.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return [CommentResponse(**c) for c in comments]

@api_router.post("/admin/comments/{comment_id}/approve")
async def approve_comment(comment_id: str, admin = Depends(require_permission("comments.moderate"))):
    result = await db.comments.update_one(
        {"id": comment_id},
        {"$set": {"status": "approved"}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Comment not found")
    return {"message": "Comment approved"}

@api_router.post("/admin/comments/{comment_id}/reject")
async def reject_comment(comment_id: str, admin = Depends(require_permission("comments.moderate"))):
    result = await db.comments.update_one(
        {"id": comment_id},
        {"$set": {"status": "rejected"}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Comment not found")
    return {"message": "Comment rejected"}

@api_router.post("/admin/comments/{comment_id}/pending")
async def set_comment_pending(comment_id: str, admin = Depends(require_permission("comments.moderate"))):
    result = await db.comments.update_one(
        {"id": comment_id},
        {"$set": {"status": "pending"}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Comment not found")
    return {"message": "Comment set to pending"}

@api_router.delete("/admin/comments/{comment_id}")
async def delete_comment(comment_id: str, admin = Depends(require_permission("comments.moderate"))):
    result = await db.comments.delete_one({"id": comment_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Comment not found")
    return {"message": "Comment deleted"}

# ============ Rating Routes ============

@api_router.get("/ratings/{software_id}")
async def get_software_ratings(software_id: str):
    """Get ratings summary for a software"""
    ratings = await db.ratings.find({"software_id": software_id}, {"_id": 0}).to_list(1000)
    
    if not ratings:
        return {
            "average_rating": 0,
            "rating_count": 0,
            "distribution": {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
        }
    
    total = sum(r["rating"] for r in ratings)
    count = len(ratings)
    
    # Calculate distribution
    distribution = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
    for r in ratings:
        distribution[r["rating"]] += 1
    
    return {
        "average_rating": round(total / count, 1),
        "rating_count": count,
        "distribution": distribution
    }

@api_router.post("/ratings")
async def submit_rating(data: RatingCreate, request: Request):
    """Submit a rating for software (one per IP per software)"""
    # Validate rating
    if data.rating < 1 or data.rating > 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")
    
    # Check if software exists
    software = await db.software.find_one({"id": data.software_id})
    if not software:
        raise HTTPException(status_code=404, detail="Software not found")
    
    # Get client IP hash for uniqueness
    client_ip = request.client.host
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        client_ip = forwarded.split(",")[0].strip()
    ip_hash = hashlib.md5(client_ip.encode()).hexdigest()[:16]
    
    # Check if already rated by this IP
    existing = await db.ratings.find_one({
        "software_id": data.software_id,
        "ip_hash": ip_hash
    })
    
    if existing:
        # Update existing rating
        await db.ratings.update_one(
            {"id": existing["id"]},
            {"$set": {
                "rating": data.rating,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )
        rating_id = existing["id"]
    else:
        # Create new rating
        rating_id = str(uuid.uuid4())
        rating = {
            "id": rating_id,
            "software_id": data.software_id,
            "rating": data.rating,
            "user_name": data.user_name or "Anonymous",
            "ip_hash": ip_hash,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.ratings.insert_one(rating)
    
    # Update software average rating
    all_ratings = await db.ratings.find({"software_id": data.software_id}, {"rating": 1}).to_list(10000)
    if all_ratings:
        avg = sum(r["rating"] for r in all_ratings) / len(all_ratings)
        await db.software.update_one(
            {"id": data.software_id},
            {"$set": {
                "average_rating": round(avg, 1),
                "rating_count": len(all_ratings)
            }}
        )
    
    return {
        "message": "Rating submitted successfully",
        "rating_id": rating_id,
        "is_update": existing is not None
    }

@api_router.get("/ratings/{software_id}/user")
async def get_user_rating(software_id: str, request: Request):
    """Check if current user has rated this software"""
    client_ip = request.client.host
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        client_ip = forwarded.split(",")[0].strip()
    ip_hash = hashlib.md5(client_ip.encode()).hexdigest()[:16]
    
    existing = await db.ratings.find_one({
        "software_id": software_id,
        "ip_hash": ip_hash
    }, {"_id": 0, "ip_hash": 0})
    
    if existing:
        return {"has_rated": True, "rating": existing["rating"]}
    return {"has_rated": False, "rating": None}

# ============ Ad Routes ============

@api_router.get("/ads")
async def get_active_ads():
    """Get all active ads for public display"""
    ads = await db.ads.find({"enabled": True}, {"_id": 0}).to_list(50)
    # Group by position
    ads_by_position = {}
    for ad in ads:
        position = ad.get('position', 'unknown')
        if position not in ads_by_position:
            ads_by_position[position] = []
        ads_by_position[position].append(ad)
    return ads_by_position

@api_router.get("/admin/ads", response_model=List[AdResponse])
async def get_all_ads(admin = Depends(require_permission("ads.view"))):
    ads = await db.ads.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return [AdResponse(**ad) for ad in ads]

@api_router.post("/admin/ads", response_model=AdResponse)
async def create_ad(data: AdCreate, admin = Depends(require_permission("ads.create"))):
    ad_id = str(uuid.uuid4())
    ad = {
        "id": ad_id,
        "name": data.name,
        "type": data.type,
        "position": data.position,
        "image_url": data.image_url,
        "link": data.link,
        "adsense_code": data.adsense_code,
        "enabled": data.enabled,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.ads.insert_one(ad)
    return AdResponse(**ad)

@api_router.put("/admin/ads/{ad_id}", response_model=AdResponse)
async def update_ad(ad_id: str, data: AdCreate, admin = Depends(require_permission("ads.edit"))):
    update_data = data.model_dump()
    
    result = await db.ads.update_one(
        {"id": ad_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Ad not found")
    
    ad = await db.ads.find_one({"id": ad_id}, {"_id": 0})
    return AdResponse(**ad)

@api_router.post("/admin/ads/{ad_id}/toggle")
async def toggle_ad(ad_id: str, admin = Depends(require_permission("ads.edit"))):
    ad = await db.ads.find_one({"id": ad_id}, {"_id": 0})
    if not ad:
        raise HTTPException(status_code=404, detail="Ad not found")
    
    new_status = not ad.get('enabled', True)
    await db.ads.update_one(
        {"id": ad_id},
        {"$set": {"enabled": new_status}}
    )
    
    return {"message": f"Ad {'enabled' if new_status else 'disabled'}", "enabled": new_status}

@api_router.delete("/admin/ads/{ad_id}")
async def delete_ad(ad_id: str, admin = Depends(require_permission("ads.delete"))):
    result = await db.ads.delete_one({"id": ad_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Ad not found")
    return {"message": "Ad deleted"}

# ============ Software Request Routes ============

@api_router.post("/requests", response_model=SoftwareRequestResponse)
async def create_software_request(data: SoftwareRequestCreate):
    """Public endpoint - Create a new software request"""
    request_id = str(uuid.uuid4())
    request_data = {
        "id": request_id,
        "software_name": data.software_name,
        "requester_name": data.requester_name or "",
        "email": data.email or "",
        "description": data.description or "",
        "official_url": data.official_url or "",
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "notes": ""
    }
    
    await db.software_requests.insert_one(request_data)
    return SoftwareRequestResponse(**request_data)

@api_router.get("/admin/requests", response_model=List[SoftwareRequestResponse])
async def get_all_requests(status: Optional[str] = None, admin = Depends(require_permission("requests.view"))):
    """Admin endpoint - Get all software requests"""
    query = {}
    if status:
        query["status"] = status
    
    requests = await db.software_requests.find(query, {"_id": 0}).sort("created_at", -1).to_list(200)
    return [SoftwareRequestResponse(**r) for r in requests]

async def send_request_notification(request_data: dict, status: str, software_url: str = None):
    """Send email notification for software request status change"""
    email = request_data.get("email")
    if not email:
        return
    
    settings = await db.site_settings.find_one({"type": "email"}, {"_id": 0})
    site_settings = await db.site_settings.find_one({"type": "general"}, {"_id": 0}) or {}
    site_name = site_settings.get("site_name", "Clodex")
    
    if not settings or not settings.get("smtp_host"):
        logger.info(f"[DEV] Request notification for {email}: Status={status}")
        return
    
    try:
        msg = MIMEMultipart()
        msg['From'] = settings.get('smtp_from', 'noreply@clodex.net')
        msg['To'] = email
        
        software_name = request_data.get("software_name", "your requested software")
        
        if status == "approved":
            msg['Subject'] = f'{site_name} - Your Request Has Been Approved!'
            body = f"""
            <html>
            <body style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #3B82F6, #06B6D4); padding: 30px; border-radius: 16px; text-align: center; margin-bottom: 20px;">
                    <h1 style="color: white; margin: 0;">Great News! 🎉</h1>
                </div>
                <h2 style="color: #1a1a1a;">Your Software Request Was Approved</h2>
                <p style="color: #525252; line-height: 1.6;">
                    We're happy to inform you that your request for <strong>{software_name}</strong> has been approved!
                </p>
                <p style="color: #525252; line-height: 1.6;">
                    Our team is now working on adding this software to our collection. We'll notify you again once it's available for download.
                </p>
                <p style="color: #8c8c8c; font-size: 14px; margin-top: 30px;">
                    Thank you for using {site_name}!
                </p>
            </body>
            </html>
            """
        elif status == "completed" and software_url:
            msg['Subject'] = f'{site_name} - Your Requested Software is Now Available!'
            body = f"""
            <html>
            <body style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #10B981, #06B6D4); padding: 30px; border-radius: 16px; text-align: center; margin-bottom: 20px;">
                    <h1 style="color: white; margin: 0;">It's Ready! 🚀</h1>
                </div>
                <h2 style="color: #1a1a1a;">{software_name} is Now Available</h2>
                <p style="color: #525252; line-height: 1.6;">
                    Great news! The software you requested is now available on our website.
                </p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="{software_url}" style="display: inline-block; background: #3B82F6; color: white; padding: 14px 30px; border-radius: 10px; text-decoration: none; font-weight: bold;">
                        Download Now
                    </a>
                </div>
                <p style="color: #8c8c8c; font-size: 14px;">
                    Thank you for your patience and for using {site_name}!
                </p>
            </body>
            </html>
            """
        elif status == "rejected":
            msg['Subject'] = f'{site_name} - Update on Your Software Request'
            body = f"""
            <html>
            <body style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #1a1a1a;">Update on Your Request</h2>
                <p style="color: #525252; line-height: 1.6;">
                    Thank you for your interest in <strong>{software_name}</strong>.
                </p>
                <p style="color: #525252; line-height: 1.6;">
                    Unfortunately, we're unable to add this software to our collection at this time. This could be due to licensing restrictions, availability issues, or other factors.
                </p>
                <p style="color: #525252; line-height: 1.6;">
                    Feel free to submit requests for other software you'd like to see on our platform.
                </p>
                <p style="color: #8c8c8c; font-size: 14px; margin-top: 30px;">
                    Thank you for using {site_name}!
                </p>
            </body>
            </html>
            """
        else:
            return
        
        msg.attach(MIMEText(body, 'html'))
        
        with smtplib.SMTP(settings['smtp_host'], settings.get('smtp_port', 587)) as server:
            server.starttls()
            if settings.get('smtp_user') and settings.get('smtp_pass'):
                server.login(settings['smtp_user'], settings['smtp_pass'])
            server.send_message(msg)
        logger.info(f"Request notification sent to {email} for status: {status}")
    except Exception as e:
        logger.error(f"Failed to send request notification: {e}")

@api_router.put("/admin/requests/{request_id}")
async def update_request_status(request_id: str, status: str, notes: Optional[str] = None, software_url: Optional[str] = None, admin = Depends(require_permission("requests.manage"))):
    """Admin endpoint - Update request status and notify user"""
    # Get request first
    request = await db.software_requests.find_one({"id": request_id}, {"_id": 0})
    if not request:
        raise HTTPException(status_code=404, detail="Request not found")
    
    update_data = {"status": status}
    if notes:
        update_data["notes"] = notes
    if software_url:
        update_data["software_url"] = software_url
    
    await db.software_requests.update_one(
        {"id": request_id},
        {"$set": update_data}
    )
    
    # Send notification email
    await send_request_notification(request, status, software_url)
    
    updated_request = await db.software_requests.find_one({"id": request_id}, {"_id": 0})
    return SoftwareRequestResponse(**updated_request)

@api_router.delete("/admin/requests/{request_id}")
async def delete_request(request_id: str, admin = Depends(require_permission("requests.manage"))):
    """Admin endpoint - Delete a request"""
    result = await db.software_requests.delete_one({"id": request_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Request not found")
    return {"message": "Request deleted"}

# ============ APK/Android App Routes ============

@api_router.get("/apks", response_model=List[APKResponse])
async def get_all_apks(category: Optional[str] = None, search: Optional[str] = None, featured: Optional[bool] = None):
    """Public endpoint - Get all Android apps"""
    query = {}
    if category:
        query["category"] = category
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
            {"developer": {"$regex": search, "$options": "i"}}
        ]
    if featured is not None:
        query["featured"] = featured
    
    apks = await db.apks.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    return [APKResponse(**apk) for apk in apks]

@api_router.get("/apks/{slug}", response_model=APKResponse)
async def get_apk_by_slug(slug: str):
    """Public endpoint - Get Android app by slug"""
    apk = await db.apks.find_one({"slug": slug}, {"_id": 0})
    if not apk:
        raise HTTPException(status_code=404, detail="App not found")
    return APKResponse(**apk)

@api_router.post("/apks/{apk_id}/download")
async def increment_apk_download(apk_id: str):
    """Public endpoint - Increment APK download count"""
    result = await db.apks.update_one(
        {"id": apk_id},
        {"$inc": {"downloads": 1}}
    )
    return {"success": True}

@api_router.post("/admin/apks", response_model=APKResponse)
async def create_apk(data: APKCreate, admin = Depends(require_permission("software.create"))):
    """Admin endpoint - Create new Android app"""
    apk_id = str(uuid.uuid4())
    apk = {
        "id": apk_id,
        "name": data.name,
        "slug": data.slug,
        "description": data.description,
        "long_description": data.long_description or "",
        "category": data.category,
        "category_name": data.category_name,
        "package_name": data.package_name,
        "version": data.version,
        "version_code": data.version_code or "",
        "size": data.size,
        "image": data.image or "",
        "gallery": data.gallery or [],
        "download_links": [link.model_dump() for link in data.download_links],
        "developer": data.developer or "",
        "min_android": data.min_android or "5.0",
        "permissions": data.permissions or [],
        "whats_new": data.whats_new or "",
        "downloads": 0,
        "file_name": data.file_name or "",
        "tags": data.tags or [],
        "featured": data.featured or False,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": None,
        "version_history": []
    }
    
    await db.apks.insert_one(apk)
    
    # Update app category count
    await db.app_categories.update_one(
        {"slug": data.category},
        {"$inc": {"count": 1}},
        upsert=True
    )
    
    # Log activity
    await log_activity(admin, "create", "apk", apk_id, data.name, f"Created Android app: {data.name}")
    
    return APKResponse(**apk)

@api_router.put("/admin/apks/{apk_id}", response_model=APKResponse)
async def update_apk(apk_id: str, data: APKUpdate, admin = Depends(require_permission("software.edit"))):
    """Admin endpoint - Update Android app"""
    update_data = {}
    
    for field, value in data.model_dump(exclude_unset=True).items():
        if value is not None:
            if field == 'download_links' and value:
                update_data[field] = [link if isinstance(link, dict) else link.model_dump() for link in value]
            else:
                update_data[field] = value
    
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.apks.update_one(
        {"id": apk_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="App not found")
    
    apk = await db.apks.find_one({"id": apk_id}, {"_id": 0})
    
    # Log activity
    await log_activity(admin, "update", "apk", apk_id, apk.get("name"), f"Updated Android app: {apk.get('name')}")
    
    return APKResponse(**apk)

@api_router.delete("/admin/apks/{apk_id}")
async def delete_apk(apk_id: str, admin = Depends(require_permission("software.delete"))):
    """Admin endpoint - Delete Android app"""
    apk = await db.apks.find_one({"id": apk_id}, {"_id": 0})
    if not apk:
        raise HTTPException(status_code=404, detail="App not found")
    
    apk_name = apk.get("name")
    await db.apks.delete_one({"id": apk_id})
    
    # Update app category count
    await db.app_categories.update_one(
        {"slug": apk["category"]},
        {"$inc": {"count": -1}}
    )
    
    # Delete related comments and ratings
    await db.apk_comments.delete_many({"apk_id": apk_id})
    await db.apk_ratings.delete_many({"apk_id": apk_id})
    
    # Log activity
    await log_activity(admin, "delete", "apk", apk_id, apk_name, f"Deleted Android app: {apk_name}")
    
    return {"message": "App deleted"}

# ============ App Category Routes ============

@api_router.get("/app-categories", response_model=List[AppCategoryResponse])
async def get_all_app_categories():
    """Public endpoint - Get all Android app categories"""
    categories = await db.app_categories.find({}, {"_id": 0}).to_list(50)
    return [AppCategoryResponse(**c) for c in categories]

@api_router.post("/admin/app-categories", response_model=AppCategoryResponse)
async def create_app_category(data: AppCategoryCreate, admin = Depends(require_permission("categories.create"))):
    """Admin endpoint - Create Android app category"""
    category_id = str(uuid.uuid4())
    category = {
        "id": category_id,
        "name": data.name,
        "slug": data.slug,
        "icon": data.icon,
        "count": 0
    }
    
    await db.app_categories.insert_one(category)
    return AppCategoryResponse(**category)

@api_router.put("/admin/app-categories/{category_id}", response_model=AppCategoryResponse)
async def update_app_category(category_id: str, data: AppCategoryCreate, admin = Depends(require_permission("categories.edit"))):
    """Admin endpoint - Update Android app category"""
    result = await db.app_categories.update_one(
        {"id": category_id},
        {"$set": {"name": data.name, "slug": data.slug, "icon": data.icon}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    
    category = await db.app_categories.find_one({"id": category_id}, {"_id": 0})
    return AppCategoryResponse(**category)

@api_router.delete("/admin/app-categories/{category_id}")
async def delete_app_category(category_id: str, admin = Depends(require_permission("categories.delete"))):
    """Admin endpoint - Delete Android app category"""
    result = await db.app_categories.delete_one({"id": category_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    return {"message": "Category deleted"}

# ============ APK Comments & Ratings ============

@api_router.get("/apk-comments/{apk_id}")
async def get_apk_comments(apk_id: str):
    """Public endpoint - Get approved comments for an APK"""
    comments = await db.apk_comments.find(
        {"apk_id": apk_id, "status": "approved"}, 
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    return comments

@api_router.post("/apk-comments")
async def create_apk_comment(apk_id: str, name: str, content: str):
    """Public endpoint - Create comment for APK"""
    comment_id = str(uuid.uuid4())
    comment = {
        "id": comment_id,
        "apk_id": apk_id,
        "name": name,
        "content": content,
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.apk_comments.insert_one(comment)
    return comment

@api_router.get("/apk-ratings/{apk_id}")
async def get_apk_ratings(apk_id: str):
    """Public endpoint - Get ratings summary for APK"""
    ratings = await db.apk_ratings.find({"apk_id": apk_id}, {"_id": 0}).to_list(1000)
    
    if not ratings:
        return {
            "average_rating": 0,
            "rating_count": 0,
            "distribution": {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
        }
    
    total = sum(r["rating"] for r in ratings)
    count = len(ratings)
    
    distribution = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
    for r in ratings:
        distribution[r["rating"]] += 1
    
    return {
        "average_rating": round(total / count, 1),
        "rating_count": count,
        "distribution": distribution
    }

@api_router.post("/apk-ratings")
async def submit_apk_rating(apk_id: str, rating: int, user_name: Optional[str] = None, request: Request = None):
    """Public endpoint - Submit rating for APK"""
    if rating < 1 or rating > 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")
    
    # Get client IP hash
    client_ip = request.client.host if request else "unknown"
    forwarded = request.headers.get("X-Forwarded-For") if request else None
    if forwarded:
        client_ip = forwarded.split(",")[0].strip()
    ip_hash = hashlib.md5(client_ip.encode()).hexdigest()[:16]
    
    # Check if already rated
    existing = await db.apk_ratings.find_one({
        "apk_id": apk_id,
        "ip_hash": ip_hash
    })
    
    if existing:
        await db.apk_ratings.update_one(
            {"id": existing["id"]},
            {"$set": {
                "rating": rating,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )
        rating_id = existing["id"]
    else:
        rating_id = str(uuid.uuid4())
        rating_doc = {
            "id": rating_id,
            "apk_id": apk_id,
            "rating": rating,
            "user_name": user_name or "Anonymous",
            "ip_hash": ip_hash,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.apk_ratings.insert_one(rating_doc)
    
    # Update APK average rating
    all_ratings = await db.apk_ratings.find({"apk_id": apk_id}, {"rating": 1}).to_list(10000)
    if all_ratings:
        avg = sum(r["rating"] for r in all_ratings) / len(all_ratings)
        await db.apks.update_one(
            {"id": apk_id},
            {"$set": {
                "average_rating": round(avg, 1),
                "rating_count": len(all_ratings)
            }}
        )
    
    return {
        "message": "Rating submitted successfully",
        "rating_id": rating_id,
        "is_update": existing is not None
    }

# ============ Upload Routes ============

@api_router.post("/admin/upload")
async def upload_file(file: UploadFile = File(...), admin = Depends(get_current_admin)):
    """Upload an image file"""
    # Validate file type
    allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Invalid file type. Only images are allowed.")
    
    # Generate unique filename
    file_ext = file.filename.split('.')[-1] if '.' in file.filename else 'jpg'
    unique_filename = f"{uuid.uuid4()}.{file_ext}"
    file_path = UPLOAD_DIR / unique_filename
    
    # Save file
    async with aiofiles.open(file_path, 'wb') as out_file:
        content = await file.read()
        await out_file.write(content)
    
    # Return URL
    file_url = f"/api/uploads/{unique_filename}"
    
    return {"url": file_url, "filename": unique_filename}

@api_router.post("/admin/upload/multiple")
async def upload_multiple_files(files: List[UploadFile] = File(...), admin = Depends(get_current_admin)):
    """Upload multiple image files"""
    allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    uploaded_files = []
    
    for file in files:
        if file.content_type not in allowed_types:
            continue
        
        file_ext = file.filename.split('.')[-1] if '.' in file.filename else 'jpg'
        unique_filename = f"{uuid.uuid4()}.{file_ext}"
        file_path = UPLOAD_DIR / unique_filename
        
        async with aiofiles.open(file_path, 'wb') as out_file:
            content = await file.read()
            await out_file.write(content)
        
        uploaded_files.append({
            "url": f"/api/uploads/{unique_filename}",
            "filename": unique_filename
        })
    
    return {"files": uploaded_files}

# ============ AI Routes ============

@api_router.post("/admin/ai/generate")
async def generate_description(data: AIGenerateRequest, admin = Depends(get_current_admin)):
    """Generate software description using AI"""
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        if not api_key:
            raise HTTPException(status_code=500, detail="AI service not configured")
        
        # Get AI settings
        settings = await db.settings.find_one({"type": "ai"}, {"_id": 0})
        model = settings.get('model', 'gpt-4o') if settings else 'gpt-4o'
        provider = settings.get('provider', 'openai') if settings else 'openai'
        
        session_id = f"ai-gen-{uuid.uuid4()}"
        
        system_message = """You are a professional software content writer. Generate engaging and informative software descriptions for a software download website.
Write in a clear, professional tone. Include:
- A brief overview of what the software does
- Key features and benefits (use bullet points)
- What's included in the download
- Any notable improvements in this version

Keep the description concise but comprehensive. Use markdown formatting."""

        chat = LlmChat(
            api_key=api_key,
            session_id=session_id,
            system_message=system_message
        ).with_model(provider, model)
        
        lang_instruction = "Write in English." if data.language == "en" else "Write in Arabic."
        
        prompt = f"""Generate a detailed description for the following software:

Software Name: {data.software_name}
Category: {data.category}
{f"Additional Features/Info: {data.features}" if data.features else ""}

{lang_instruction}

Include:
1. A brief introduction (2-3 sentences)
2. Key Features (5-7 bullet points)
3. What's Included section
4. System compatibility notes"""

        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        return {"description": response, "success": True}
        
    except ImportError:
        raise HTTPException(status_code=500, detail="AI library not installed")
    except Exception as e:
        logger.error(f"AI generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI generation failed: {str(e)}")

@api_router.get("/admin/ai/settings")
async def get_ai_settings(admin = Depends(get_current_admin)):
    """Get AI settings"""
    settings = await db.settings.find_one({"type": "ai"}, {"_id": 0})
    if not settings:
        return {"enabled": False, "model": "gpt-4o", "provider": "openai"}
    return settings

@api_router.put("/admin/ai/settings")
async def update_ai_settings(data: AISettingsUpdate, admin = Depends(get_current_admin)):
    """Update AI settings"""
    update_data = {
        "type": "ai",
        "enabled": data.enabled,
        "default_provider": data.default_provider
    }
    if data.providers:
        # Store providers config (mask API keys for security)
        providers_data = []
        for p in data.providers:
            provider_entry = {
                "provider": p.provider,
                "model": p.model,
                "enabled": p.enabled
            }
            if p.api_key:
                provider_entry["api_key"] = p.api_key  # In production, encrypt this
            providers_data.append(provider_entry)
        update_data["providers"] = providers_data
    
    await db.settings.update_one(
        {"type": "ai"},
        {"$set": update_data},
        upsert=True
    )
    return {"message": "Settings updated", "enabled": data.enabled}

# ============ 2FA Management Routes ============

@api_router.get("/admin/2fa/status")
async def get_2fa_status(admin = Depends(get_current_admin)):
    """Get current 2FA status for admin"""
    admin_full = await db.admins.find_one({"id": admin['id']}, {"_id": 0, "password": 0})
    return {
        "enabled": admin_full.get("two_fa_enabled", False),
        "methods": admin_full.get("two_fa_methods", []),
        "totp_configured": bool(admin_full.get("totp_secret"))
    }

@api_router.post("/admin/2fa/setup/totp")
async def setup_totp(admin = Depends(get_current_admin)):
    """Initialize TOTP setup - returns QR code"""
    admin_full = await db.admins.find_one({"id": admin['id']}, {"_id": 0})
    
    # Generate new secret
    secret = generate_totp_secret()
    qr_code = generate_totp_qr(secret, admin_full['email'])
    
    # Store secret temporarily (not enabled yet)
    await db.admins.update_one(
        {"id": admin['id']},
        {"$set": {"totp_secret_pending": secret}}
    )
    
    return {
        "secret": secret,
        "qr_code": f"data:image/png;base64,{qr_code}"
    }

@api_router.post("/admin/2fa/verify/totp")
async def verify_and_enable_totp(data: TwoFAVerify, admin = Depends(get_current_admin)):
    """Verify TOTP code and enable 2FA"""
    admin_full = await db.admins.find_one({"id": admin['id']}, {"_id": 0})
    
    pending_secret = admin_full.get("totp_secret_pending")
    if not pending_secret:
        raise HTTPException(status_code=400, detail="No pending TOTP setup")
    
    if not verify_totp(pending_secret, data.code):
        raise HTTPException(status_code=401, detail="Invalid code")
    
    # Enable TOTP
    methods = admin_full.get("two_fa_methods", [])
    if "totp" not in methods:
        methods.append("totp")
    
    await db.admins.update_one(
        {"id": admin['id']},
        {"$set": {
            "totp_secret": pending_secret,
            "two_fa_enabled": True,
            "two_fa_methods": methods
        },
        "$unset": {"totp_secret_pending": ""}}
    )
    
    return {"message": "TOTP enabled successfully", "methods": methods}

@api_router.post("/admin/2fa/setup/email")
async def setup_email_2fa(admin = Depends(get_current_admin)):
    """Enable email 2FA"""
    admin_full = await db.admins.find_one({"id": admin['id']}, {"_id": 0})
    
    methods = admin_full.get("two_fa_methods", [])
    if "email" not in methods:
        methods.append("email")
    
    await db.admins.update_one(
        {"id": admin['id']},
        {"$set": {
            "two_fa_enabled": True,
            "two_fa_methods": methods
        }}
    )
    
    return {"message": "Email 2FA enabled", "methods": methods}

@api_router.delete("/admin/2fa/disable/{method}")
async def disable_2fa_method(method: str, admin = Depends(get_current_admin)):
    """Disable a specific 2FA method"""
    admin_full = await db.admins.find_one({"id": admin['id']}, {"_id": 0})
    
    methods = admin_full.get("two_fa_methods", [])
    if method in methods:
        methods.remove(method)
    
    update_data = {"two_fa_methods": methods}
    if method == "totp":
        update_data["totp_secret"] = None
    
    if len(methods) == 0:
        update_data["two_fa_enabled"] = False
    
    await db.admins.update_one(
        {"id": admin['id']},
        {"$set": update_data}
    )
    
    return {"message": f"{method} 2FA disabled", "methods": methods}

@api_router.get("/admin/trusted-devices")
async def get_trusted_devices(admin = Depends(get_current_admin)):
    """Get list of trusted devices"""
    devices = await db.trusted_devices.find(
        {"admin_id": admin['id']}, 
        {"_id": 0}
    ).to_list(50)
    return devices

@api_router.delete("/admin/trusted-devices/{device_token}")
async def remove_trusted_device(device_token: str, admin = Depends(get_current_admin)):
    """Remove a trusted device"""
    await db.trusted_devices.delete_one({
        "admin_id": admin['id'],
        "device_token": device_token
    })
    return {"message": "Device removed"}

# ============ User Management Routes ============

@api_router.get("/admin/roles")
async def get_available_roles(admin = Depends(require_permission("users.view"))):
    """Get available roles and their permissions"""
    return {
        "roles": [
            {
                "id": role_id,
                "name": role_data["name"],
                "description": role_data["description"],
                "permissions": role_data["permissions"]
            }
            for role_id, role_data in ROLES.items()
        ]
    }

@api_router.get("/admin/users", response_model=List[UserResponse])
async def get_all_users(admin = Depends(require_permission("users.view"))):
    """Get all users/staff members"""
    users = await db.admins.find({}, {"_id": 0, "password": 0, "totp_secret": 0, "totp_secret_pending": 0}).to_list(100)
    
    result = []
    for user in users:
        user_data = {
            "id": user.get("id"),
            "name": user.get("name"),
            "email": user.get("email"),
            "role": user.get("role", "admin"),
            "permissions": get_user_permissions(user),
            "is_active": user.get("is_active", True),
            "two_fa_enabled": user.get("two_fa_enabled", False),
            "created_at": user.get("created_at", ""),
            "last_login": user.get("last_login")
        }
        result.append(UserResponse(**user_data))
    
    return result

@api_router.get("/admin/users/{user_id}", response_model=UserResponse)
async def get_user(user_id: str, admin = Depends(require_permission("users.view"))):
    """Get a specific user"""
    user = await db.admins.find_one({"id": user_id}, {"_id": 0, "password": 0, "totp_secret": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return UserResponse(
        id=user.get("id"),
        name=user.get("name"),
        email=user.get("email"),
        role=user.get("role", "admin"),
        permissions=get_user_permissions(user),
        is_active=user.get("is_active", True),
        two_fa_enabled=user.get("two_fa_enabled", False),
        created_at=user.get("created_at", ""),
        last_login=user.get("last_login")
    )

@api_router.post("/admin/users", response_model=UserResponse)
async def create_user(data: UserCreate, admin = Depends(require_permission("users.create"))):
    """Create a new user/staff member"""
    # Check if email already exists
    existing = await db.admins.find_one({"email": data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already exists")
    
    # Validate role
    if data.role not in ROLES:
        raise HTTPException(status_code=400, detail=f"Invalid role. Must be one of: {list(ROLES.keys())}")
    
    # Only super_admin can create super_admin users
    if data.role == "super_admin" and admin.get("role") != "super_admin":
        raise HTTPException(status_code=403, detail="Only super admins can create super admin users")
    
    user_id = str(uuid.uuid4())
    user_data = {
        "id": user_id,
        "name": data.name,
        "email": data.email,
        "password": hash_password(data.password),
        "role": data.role,
        "custom_permissions": data.custom_permissions or [],
        "is_active": data.is_active,
        "two_fa_enabled": False,
        "two_fa_methods": [],
        "created_at": datetime.now(timezone.utc).isoformat(),
        "created_by": admin.get("id")
    }
    
    await db.admins.insert_one(user_data)
    
    return UserResponse(
        id=user_id,
        name=data.name,
        email=data.email,
        role=data.role,
        permissions=get_user_permissions(user_data),
        is_active=data.is_active,
        two_fa_enabled=False,
        created_at=user_data["created_at"],
        last_login=None
    )

@api_router.put("/admin/users/{user_id}", response_model=UserResponse)
async def update_user(user_id: str, data: UserUpdate, admin = Depends(require_permission("users.edit"))):
    """Update a user"""
    user = await db.admins.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Prevent editing super_admin unless you are super_admin
    if user.get("role") == "super_admin" and admin.get("role") != "super_admin":
        raise HTTPException(status_code=403, detail="Cannot edit super admin users")
    
    # Prevent changing role to super_admin unless you are super_admin
    if data.role == "super_admin" and admin.get("role") != "super_admin":
        raise HTTPException(status_code=403, detail="Cannot assign super admin role")
    
    update_data = {}
    if data.name is not None:
        update_data["name"] = data.name
    if data.email is not None:
        # Check if email is taken by another user
        existing = await db.admins.find_one({"email": data.email, "id": {"$ne": user_id}})
        if existing:
            raise HTTPException(status_code=400, detail="Email already exists")
        update_data["email"] = data.email
    if data.password is not None:
        update_data["password"] = hash_password(data.password)
    if data.role is not None:
        if data.role not in ROLES:
            raise HTTPException(status_code=400, detail=f"Invalid role")
        update_data["role"] = data.role
    if data.custom_permissions is not None:
        update_data["custom_permissions"] = data.custom_permissions
    if data.is_active is not None:
        update_data["is_active"] = data.is_active
    
    if update_data:
        await db.admins.update_one({"id": user_id}, {"$set": update_data})
    
    # Fetch updated user
    updated_user = await db.admins.find_one({"id": user_id}, {"_id": 0, "password": 0, "totp_secret": 0})
    
    return UserResponse(
        id=updated_user.get("id"),
        name=updated_user.get("name"),
        email=updated_user.get("email"),
        role=updated_user.get("role", "admin"),
        permissions=get_user_permissions(updated_user),
        is_active=updated_user.get("is_active", True),
        two_fa_enabled=updated_user.get("two_fa_enabled", False),
        created_at=updated_user.get("created_at", ""),
        last_login=updated_user.get("last_login")
    )

@api_router.delete("/admin/users/{user_id}")
async def delete_user(user_id: str, admin = Depends(require_permission("users.delete"))):
    """Delete a user"""
    user = await db.admins.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Prevent self-deletion
    if user_id == admin.get("id"):
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
    
    # Prevent deleting super_admin unless you are super_admin
    if user.get("role") == "super_admin" and admin.get("role") != "super_admin":
        raise HTTPException(status_code=403, detail="Cannot delete super admin users")
    
    await db.admins.delete_one({"id": user_id})
    await db.trusted_devices.delete_many({"admin_id": user_id})
    
    return {"message": "User deleted"}

@api_router.post("/admin/users/{user_id}/reset-password")
async def reset_user_password(user_id: str, admin = Depends(require_permission("users.edit"))):
    """Reset user password and return a temporary one"""
    user = await db.admins.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Generate temporary password
    temp_password = secrets.token_urlsafe(12)
    
    await db.admins.update_one(
        {"id": user_id},
        {"$set": {"password": hash_password(temp_password)}}
    )
    
    return {"temporary_password": temp_password, "message": "Password reset. Please share this temporary password securely."}

@api_router.post("/admin/users/{user_id}/toggle-active")
async def toggle_user_active(user_id: str, admin = Depends(require_permission("users.edit"))):
    """Toggle user active status"""
    user = await db.admins.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Prevent self-deactivation
    if user_id == admin.get("id"):
        raise HTTPException(status_code=400, detail="Cannot deactivate yourself")
    
    new_status = not user.get("is_active", True)
    await db.admins.update_one({"id": user_id}, {"$set": {"is_active": new_status}})
    
    return {"is_active": new_status, "message": f"User {'activated' if new_status else 'deactivated'}"}

# ============ Site Settings Routes ============

@api_router.get("/admin/site-settings")
async def get_site_settings(admin = Depends(require_permission("settings.view"))):
    """Get all site settings"""
    general = await db.site_settings.find_one({"type": "general"}, {"_id": 0}) or {}
    security = await db.site_settings.find_one({"type": "security"}, {"_id": 0}) or {}
    email_settings = await db.site_settings.find_one({"type": "email"}, {"_id": 0}) or {}
    
    return {
        "general": {
            "site_name": general.get("site_name", "Clodex"),
            "site_description": general.get("site_description", "Your trusted source for quality software"),
            "site_logo": general.get("site_logo", ""),
            "site_favicon": general.get("site_favicon", ""),
            "contact_email": general.get("contact_email", "contact@clodex.net"),
            "social_twitter": general.get("social_twitter", ""),
            "social_facebook": general.get("social_facebook", ""),
            "social_github": general.get("social_github", ""),
            "seo_keywords": general.get("seo_keywords", "software, downloads, free software"),
            "seo_author": general.get("seo_author", "Clodex"),
            "google_analytics_id": general.get("google_analytics_id", ""),
            "footer_text": general.get("footer_text", "")
        },
        "security": {
            "two_fa_required_for_login": security.get("two_fa_required_for_login", False),
            "two_fa_required_for_sensitive": security.get("two_fa_required_for_sensitive", True),
            "session_timeout_hours": security.get("session_timeout_hours", 24),
            "max_login_attempts": security.get("max_login_attempts", 5)
        },
        "email": {
            "smtp_host": email_settings.get("smtp_host", ""),
            "smtp_port": email_settings.get("smtp_port", 587),
            "smtp_user": email_settings.get("smtp_user", ""),
            "smtp_from": email_settings.get("smtp_from", ""),
            "smtp_configured": bool(email_settings.get("smtp_host"))
        }
    }

@api_router.put("/admin/site-settings/general")
async def update_general_settings(data: SiteSettingsUpdate, admin = Depends(require_permission("settings.edit"))):
    """Update general site settings"""
    update_data = {"type": "general"}
    for field, value in data.model_dump(exclude_none=True).items():
        update_data[field] = value
    
    await db.site_settings.update_one(
        {"type": "general"},
        {"$set": update_data},
        upsert=True
    )
    return {"message": "Settings updated"}

@api_router.put("/admin/site-settings/security")
async def update_security_settings(data: SecuritySettingsUpdate, admin = Depends(require_permission("settings.edit"))):
    """Update security settings"""
    await db.site_settings.update_one(
        {"type": "security"},
        {"$set": {
            "type": "security",
            "two_fa_required_for_login": data.two_fa_required_for_login,
            "two_fa_required_for_sensitive": data.two_fa_required_for_sensitive,
            "session_timeout_hours": data.session_timeout_hours,
            "max_login_attempts": data.max_login_attempts
        }},
        upsert=True
    )
    return {"message": "Security settings updated"}

@api_router.put("/admin/site-settings/email")
async def update_email_settings(
    smtp_host: str = Form(""),
    smtp_port: int = Form(587),
    smtp_user: str = Form(""),
    smtp_pass: str = Form(""),
    smtp_from: str = Form(""),
    admin = Depends(get_current_admin)
):
    """Update email/SMTP settings"""
    update_data = {
        "type": "email",
        "smtp_host": smtp_host,
        "smtp_port": smtp_port,
        "smtp_user": smtp_user,
        "smtp_from": smtp_from
    }
    if smtp_pass:  # Only update password if provided
        update_data["smtp_pass"] = smtp_pass
    
    await db.site_settings.update_one(
        {"type": "email"},
        {"$set": update_data},
        upsert=True
    )
    return {"message": "Email settings updated"}

@api_router.post("/admin/site-settings/email/test")
async def test_email_settings(admin = Depends(get_current_admin)):
    """Send a test email"""
    admin_full = await db.admins.find_one({"id": admin['id']}, {"_id": 0})
    otp = generate_email_otp()
    await send_otp_email(admin_full['email'], otp)
    return {"message": f"Test email sent to {admin_full['email']}"}

# ============ Server Settings Routes ============

@api_router.get("/admin/servers")
async def get_servers(admin = Depends(require_permission("system.view"))):
    """Get configured upload servers"""
    servers = await db.servers.find({}, {"_id": 0}).to_list(50)
    return servers

@api_router.post("/admin/servers")
async def add_server(name: str = Form(...), url: str = Form(...), api_key: str = Form(None), admin = Depends(require_permission("system.manage"))):
    """Add a new upload server"""
    server_id = str(uuid.uuid4())
    server = {
        "id": server_id,
        "name": name,
        "url": url,
        "api_key": api_key,
        "enabled": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.servers.insert_one(server)
    return {"message": "Server added", "server": server}

@api_router.delete("/admin/servers/{server_id}")
async def delete_server(server_id: str, admin = Depends(require_permission("system.manage"))):
    """Delete an upload server"""
    result = await db.servers.delete_one({"id": server_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Server not found")
    return {"message": "Server deleted"}

# ============ Storage Servers Management ============

@api_router.get("/admin/storage-servers", response_model=List[StorageServerResponse])
async def get_storage_servers(admin = Depends(require_permission("system.view"))):
    """Get all configured storage servers"""
    servers = await db.storage_servers.find({}, {"_id": 0, "access_key": 0, "secret_key": 0}).to_list(50)
    return [StorageServerResponse(**s) for s in servers]

@api_router.post("/admin/storage-servers", response_model=StorageServerResponse)
async def create_storage_server(data: StorageServerCreate, admin = Depends(require_permission("system.manage"))):
    """Add a new storage server"""
    server_id = str(uuid.uuid4())
    
    # If this is set as default, unset other defaults
    if data.is_default:
        await db.storage_servers.update_many({}, {"$set": {"is_default": False}})
    
    server = {
        "id": server_id,
        "name": data.name,
        "type": data.type,
        "endpoint": data.endpoint,
        "access_key": data.access_key,
        "secret_key": data.secret_key,
        "bucket": data.bucket,
        "port": data.port,
        "base_path": data.base_path or "/",
        "is_default": data.is_default,
        "extra_config": data.extra_config or {},
        "status": "active",
        "last_check": None,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.storage_servers.insert_one(server)
    
    # Don't return sensitive data
    server.pop('access_key', None)
    server.pop('secret_key', None)
    
    return StorageServerResponse(**server)

@api_router.put("/admin/storage-servers/{server_id}")
async def update_storage_server(server_id: str, data: StorageServerCreate, admin = Depends(require_permission("system.manage"))):
    """Update a storage server"""
    # If this is set as default, unset other defaults
    if data.is_default:
        await db.storage_servers.update_many({"id": {"$ne": server_id}}, {"$set": {"is_default": False}})
    
    update_data = {
        "name": data.name,
        "type": data.type,
        "endpoint": data.endpoint,
        "bucket": data.bucket,
        "port": data.port,
        "base_path": data.base_path or "/",
        "is_default": data.is_default,
        "extra_config": data.extra_config or {}
    }
    
    # Only update credentials if provided
    if data.access_key:
        update_data["access_key"] = data.access_key
    if data.secret_key:
        update_data["secret_key"] = data.secret_key
    
    result = await db.storage_servers.update_one(
        {"id": server_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Server not found")
    
    return {"message": "Server updated"}

@api_router.post("/admin/storage-servers/{server_id}/test")
async def test_storage_server(server_id: str, admin = Depends(require_permission("system.manage"))):
    """Test connection to a storage server"""
    server = await db.storage_servers.find_one({"id": server_id}, {"_id": 0})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    
    try:
        # Test connection based on server type
        if server['type'] == 's3':
            # Test S3 connection
            async with httpx.AsyncClient() as client:
                # Simple HEAD request to check if endpoint is reachable
                response = await client.head(server['endpoint'], timeout=10)
                status = "connected" if response.status_code < 500 else "error"
        elif server['type'] == 'ftp' or server['type'] == 'sftp':
            # For FTP/SFTP, just mark as pending manual verification
            status = "pending_verification"
        elif server['type'] == 'custom_api':
            # Test custom API endpoint
            async with httpx.AsyncClient() as client:
                response = await client.get(f"{server['endpoint']}/health", timeout=10)
                status = "connected" if response.status_code == 200 else "error"
        else:
            status = "unknown_type"
        
        # Update server status
        await db.storage_servers.update_one(
            {"id": server_id},
            {"$set": {"status": status, "last_check": datetime.now(timezone.utc).isoformat()}}
        )
        
        return {"status": status, "message": f"Connection test: {status}"}
        
    except Exception as e:
        await db.storage_servers.update_one(
            {"id": server_id},
            {"$set": {"status": "error", "last_check": datetime.now(timezone.utc).isoformat()}}
        )
        return {"status": "error", "message": str(e)}

@api_router.post("/admin/storage-servers/{server_id}/set-default")
async def set_default_storage_server(server_id: str, admin = Depends(require_permission("system.manage"))):
    """Set a storage server as default"""
    server = await db.storage_servers.find_one({"id": server_id}, {"_id": 0})
    if not server:
        raise HTTPException(status_code=404, detail="Server not found")
    
    # Unset all defaults
    await db.storage_servers.update_many({}, {"$set": {"is_default": False}})
    # Set this as default
    await db.storage_servers.update_one({"id": server_id}, {"$set": {"is_default": True}})
    
    return {"message": f"{server['name']} is now the default storage server"}

@api_router.delete("/admin/storage-servers/{server_id}")
async def delete_storage_server(server_id: str, admin = Depends(require_permission("system.manage"))):
    """Delete a storage server"""
    result = await db.storage_servers.delete_one({"id": server_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Server not found")
    return {"message": "Storage server deleted"}

# ============ Backup & Update System ============

def get_dir_size(path: Path) -> int:
    """Get total size of a directory"""
    total = 0
    for p in path.rglob('*'):
        if p.is_file():
            total += p.stat().st_size
    return total

def format_size(size_bytes: int) -> str:
    """Format bytes to human readable"""
    for unit in ['B', 'KB', 'MB', 'GB']:
        if size_bytes < 1024:
            return f"{size_bytes:.1f} {unit}"
        size_bytes /= 1024
    return f"{size_bytes:.1f} TB"

async def create_backup_task(backup_id: str, backup_type: str, notes: str = ""):
    """Background task to create backup"""
    try:
        # Update status to in_progress
        await db.backups.update_one(
            {"id": backup_id},
            {"$set": {"status": "in_progress"}}
        )
        
        timestamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
        backup_name = f"backup_{timestamp}_{backup_id[:8]}.zip"
        backup_path = BACKUP_DIR / backup_name
        
        # Create zip backup of frontend and uploads
        frontend_dir = ROOT_DIR.parent / 'frontend' / 'src'
        
        with zipfile.ZipFile(backup_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
            # Backup frontend source
            if frontend_dir.exists():
                for file_path in frontend_dir.rglob('*'):
                    if file_path.is_file() and 'node_modules' not in str(file_path):
                        arcname = f"frontend/src/{file_path.relative_to(frontend_dir)}"
                        zipf.write(file_path, arcname)
            
            # Backup uploads
            if UPLOAD_DIR.exists():
                for file_path in UPLOAD_DIR.rglob('*'):
                    if file_path.is_file():
                        arcname = f"uploads/{file_path.relative_to(UPLOAD_DIR)}"
                        zipf.write(file_path, arcname)
            
            # Backup database export
            db_export = {
                "software": await db.software.find({}, {"_id": 0}).to_list(1000),
                "categories": await db.categories.find({}, {"_id": 0}).to_list(100),
                "comments": await db.comments.find({}, {"_id": 0}).to_list(10000),
                "ads": await db.ads.find({}, {"_id": 0}).to_list(100),
                "settings": await db.settings.find({}, {"_id": 0}).to_list(100),
                "storage_servers": await db.storage_servers.find({}, {"_id": 0}).to_list(50),
                "exported_at": datetime.now(timezone.utc).isoformat()
            }
            zipf.writestr("database_export.json", json.dumps(db_export, indent=2, ensure_ascii=False))
        
        # Get backup size
        backup_size = format_size(backup_path.stat().st_size)
        
        # Update backup record
        await db.backups.update_one(
            {"id": backup_id},
            {"$set": {
                "status": "completed",
                "file_path": str(backup_path),
                "size": backup_size,
                "name": backup_name
            }}
        )
        
        logger.info(f"Backup completed: {backup_name} ({backup_size})")
        
    except Exception as e:
        logger.error(f"Backup failed: {str(e)}")
        await db.backups.update_one(
            {"id": backup_id},
            {"$set": {"status": "failed", "notes": str(e)}}
        )

@api_router.get("/admin/backups", response_model=List[BackupResponse])
async def get_backups(admin = Depends(require_permission("system.view"))):
    """Get all backups"""
    backups = await db.backups.find({}, {"_id": 0}).sort("created_at", -1).to_list(50)
    return [BackupResponse(**b) for b in backups]

@api_router.post("/admin/backups")
async def create_backup(
    background_tasks: BackgroundTasks,
    notes: str = "",
    admin = Depends(require_permission("system.manage"))
):
    """Create a new backup"""
    backup_id = str(uuid.uuid4())
    
    backup = {
        "id": backup_id,
        "name": "Creating...",
        "size": "0 B",
        "type": "manual",
        "status": "pending",
        "file_path": "",
        "notes": notes,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.backups.insert_one(backup)
    
    # Start backup in background
    background_tasks.add_task(create_backup_task, backup_id, "manual", notes)
    
    return {"message": "Backup started", "backup_id": backup_id}

@api_router.get("/admin/backups/{backup_id}/download")
async def download_backup(backup_id: str, admin = Depends(require_permission("system.manage"))):
    """Download a backup file"""
    backup = await db.backups.find_one({"id": backup_id}, {"_id": 0})
    if not backup:
        raise HTTPException(status_code=404, detail="Backup not found")
    
    if backup['status'] != 'completed':
        raise HTTPException(status_code=400, detail="Backup not ready")
    
    file_path = Path(backup['file_path'])
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Backup file not found")
    
    return FileResponse(
        file_path,
        media_type='application/zip',
        filename=backup['name']
    )

@api_router.post("/admin/backups/{backup_id}/restore")
async def restore_backup(backup_id: str, background_tasks: BackgroundTasks, admin = Depends(require_permission("system.manage"))):
    """Restore from a backup"""
    backup = await db.backups.find_one({"id": backup_id}, {"_id": 0})
    if not backup:
        raise HTTPException(status_code=404, detail="Backup not found")
    
    if backup['status'] != 'completed':
        raise HTTPException(status_code=400, detail="Backup not ready")
    
    file_path = Path(backup['file_path'])
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Backup file not found")
    
    # Create a restore record
    restore_id = str(uuid.uuid4())
    restore_record = {
        "id": restore_id,
        "backup_id": backup_id,
        "status": "in_progress",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.restores.insert_one(restore_record)
    
    try:
        # Extract backup
        with zipfile.ZipFile(file_path, 'r') as zipf:
            # Restore database
            if 'database_export.json' in zipf.namelist():
                db_data = json.loads(zipf.read('database_export.json').decode('utf-8'))
                
                # Restore collections
                if db_data.get('software'):
                    await db.software.delete_many({})
                    await db.software.insert_many(db_data['software'])
                
                if db_data.get('categories'):
                    await db.categories.delete_many({})
                    await db.categories.insert_many(db_data['categories'])
                
                if db_data.get('comments'):
                    await db.comments.delete_many({})
                    await db.comments.insert_many(db_data['comments'])
                
                if db_data.get('ads'):
                    await db.ads.delete_many({})
                    await db.ads.insert_many(db_data['ads'])
            
            # Restore uploads
            for name in zipf.namelist():
                if name.startswith('uploads/'):
                    # Extract to uploads directory
                    target_path = UPLOAD_DIR / name.replace('uploads/', '')
                    target_path.parent.mkdir(parents=True, exist_ok=True)
                    with zipf.open(name) as src, open(target_path, 'wb') as dst:
                        dst.write(src.read())
        
        await db.restores.update_one(
            {"id": restore_id},
            {"$set": {"status": "completed"}}
        )
        
        return {"message": "Restore completed successfully", "restore_id": restore_id}
        
    except Exception as e:
        await db.restores.update_one(
            {"id": restore_id},
            {"$set": {"status": "failed", "error": str(e)}}
        )
        raise HTTPException(status_code=500, detail=f"Restore failed: {str(e)}")

@api_router.delete("/admin/backups/{backup_id}")
async def delete_backup(backup_id: str, admin = Depends(get_current_admin)):
    """Delete a backup"""
    backup = await db.backups.find_one({"id": backup_id}, {"_id": 0})
    if not backup:
        raise HTTPException(status_code=404, detail="Backup not found")
    
    # Delete file if exists
    if backup.get('file_path'):
        file_path = Path(backup['file_path'])
        if file_path.exists():
            file_path.unlink()
    
    await db.backups.delete_one({"id": backup_id})
    return {"message": "Backup deleted"}

# ============ Site Updates ============

@api_router.get("/admin/site-info")
async def get_site_info(admin = Depends(get_current_admin)):
    """Get current site version and info"""
    site_info = await db.settings.find_one({"type": "site_info"}, {"_id": 0})
    if not site_info:
        site_info = {
            "type": "site_info",
            "version": "1.0.0",
            "last_update": None,
            "update_channel": "stable"
        }
        await db.settings.insert_one(site_info)
    
    return site_info

@api_router.get("/admin/site-updates", response_model=List[SiteUpdateResponse])
async def get_site_updates(admin = Depends(get_current_admin)):
    """Get site update history"""
    updates = await db.site_updates.find({}, {"_id": 0}).sort("created_at", -1).to_list(50)
    return [SiteUpdateResponse(**u) for u in updates]

@api_router.post("/admin/site-updates/upload")
async def upload_site_update(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    version: str = Form(...),
    changelog: str = Form(""),
    notes: str = Form(""),
    admin = Depends(get_current_admin)
):
    """Upload a new site update package"""
    # Validate file type
    if not file.filename.endswith('.zip'):
        raise HTTPException(status_code=400, detail="Only .zip files are allowed")
    
    # Get current version
    site_info = await db.settings.find_one({"type": "site_info"}, {"_id": 0})
    current_version = site_info.get('version', '1.0.0') if site_info else '1.0.0'
    
    # Create update record
    update_id = str(uuid.uuid4())
    update_file_name = f"update_{version}_{update_id[:8]}.zip"
    update_file_path = UPDATE_DIR / update_file_name
    
    # Save update file
    async with aiofiles.open(update_file_path, 'wb') as f:
        content = await file.read()
        await f.write(content)
    
    update_record = {
        "id": update_id,
        "version": version,
        "previous_version": current_version,
        "changelog": changelog,
        "notes": notes,
        "file_path": str(update_file_path),
        "backup_id": None,
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "applied_at": None
    }
    
    await db.site_updates.insert_one(update_record)
    
    return {
        "message": "Update uploaded successfully",
        "update_id": update_id,
        "version": version,
        "status": "pending"
    }

@api_router.post("/admin/site-updates/{update_id}/apply")
async def apply_site_update(
    update_id: str,
    background_tasks: BackgroundTasks,
    create_backup: bool = True,
    admin = Depends(get_current_admin)
):
    """Apply a pending site update"""
    update = await db.site_updates.find_one({"id": update_id}, {"_id": 0})
    if not update:
        raise HTTPException(status_code=404, detail="Update not found")
    
    if update['status'] != 'pending':
        raise HTTPException(status_code=400, detail=f"Update is {update['status']}, cannot apply")
    
    file_path = Path(update['file_path'])
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Update file not found")
    
    backup_id = None
    
    # Create backup before update
    if create_backup:
        backup_id = str(uuid.uuid4())
        backup = {
            "id": backup_id,
            "name": f"auto_backup_before_{update['version']}",
            "size": "0 B",
            "type": "auto_before_update",
            "status": "pending",
            "file_path": "",
            "notes": f"Automatic backup before update to v{update['version']}",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.backups.insert_one(backup)
        
        # Wait for backup to complete
        await create_backup_task(backup_id, "auto_before_update", f"Before update to {update['version']}")
        
        # Check backup status
        backup = await db.backups.find_one({"id": backup_id}, {"_id": 0})
        if backup['status'] != 'completed':
            raise HTTPException(status_code=500, detail="Backup failed, update cancelled")
    
    # Update status
    await db.site_updates.update_one(
        {"id": update_id},
        {"$set": {"status": "in_progress", "backup_id": backup_id}}
    )
    
    try:
        # Extract and apply update
        frontend_dir = ROOT_DIR.parent / 'frontend' / 'src'
        
        with zipfile.ZipFile(file_path, 'r') as zipf:
            for name in zipf.namelist():
                if name.startswith('frontend/src/'):
                    # Extract to frontend/src
                    target_name = name.replace('frontend/src/', '')
                    if target_name:
                        target_path = frontend_dir / target_name
                        target_path.parent.mkdir(parents=True, exist_ok=True)
                        with zipf.open(name) as src:
                            content = src.read()
                            if content:  # Only write if file has content (not directory)
                                with open(target_path, 'wb') as dst:
                                    dst.write(content)
        
        # Update site version
        await db.settings.update_one(
            {"type": "site_info"},
            {"$set": {
                "version": update['version'],
                "last_update": datetime.now(timezone.utc).isoformat()
            }},
            upsert=True
        )
        
        # Mark update as completed
        await db.site_updates.update_one(
            {"id": update_id},
            {"$set": {
                "status": "completed",
                "applied_at": datetime.now(timezone.utc).isoformat()
            }}
        )
        
        return {
            "message": f"Update to v{update['version']} applied successfully",
            "backup_id": backup_id,
            "status": "completed"
        }
        
    except Exception as e:
        await db.site_updates.update_one(
            {"id": update_id},
            {"$set": {"status": "failed", "notes": str(e)}}
        )
        raise HTTPException(status_code=500, detail=f"Update failed: {str(e)}")

@api_router.post("/admin/site-updates/{update_id}/rollback")
async def rollback_site_update(update_id: str, admin = Depends(get_current_admin)):
    """Rollback a site update using its backup"""
    update = await db.site_updates.find_one({"id": update_id}, {"_id": 0})
    if not update:
        raise HTTPException(status_code=404, detail="Update not found")
    
    if not update.get('backup_id'):
        raise HTTPException(status_code=400, detail="No backup available for this update")
    
    # Restore from backup
    backup = await db.backups.find_one({"id": update['backup_id']}, {"_id": 0})
    if not backup or backup['status'] != 'completed':
        raise HTTPException(status_code=400, detail="Backup not available")
    
    # Use restore function
    file_path = Path(backup['file_path'])
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Backup file not found")
    
    try:
        with zipfile.ZipFile(file_path, 'r') as zipf:
            # Restore frontend files
            frontend_dir = ROOT_DIR.parent / 'frontend' / 'src'
            for name in zipf.namelist():
                if name.startswith('frontend/src/'):
                    target_name = name.replace('frontend/src/', '')
                    if target_name:
                        target_path = frontend_dir / target_name
                        target_path.parent.mkdir(parents=True, exist_ok=True)
                        with zipf.open(name) as src:
                            content = src.read()
                            if content:
                                with open(target_path, 'wb') as dst:
                                    dst.write(content)
            
            # Restore database
            if 'database_export.json' in zipf.namelist():
                db_data = json.loads(zipf.read('database_export.json').decode('utf-8'))
                if db_data.get('software'):
                    await db.software.delete_many({})
                    await db.software.insert_many(db_data['software'])
        
        # Update site version back
        await db.settings.update_one(
            {"type": "site_info"},
            {"$set": {"version": update['previous_version']}}
        )
        
        # Mark update as rolled back
        await db.site_updates.update_one(
            {"id": update_id},
            {"$set": {"status": "rolled_back"}}
        )
        
        return {
            "message": f"Rolled back to v{update['previous_version']}",
            "status": "rolled_back"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Rollback failed: {str(e)}")

# ============ Analytics Routes ============

async def get_geo_from_ip(ip: str) -> dict:
    """Get country from IP address using free API"""
    try:
        if ip in ['127.0.0.1', 'localhost', '::1']:
            return {"country": "Local", "country_code": "LC"}
        
        async with httpx.AsyncClient() as client:
            response = await client.get(f"http://ip-api.com/json/{ip}?fields=country,countryCode", timeout=5.0)
            if response.status_code == 200:
                data = response.json()
                return {
                    "country": data.get("country", "Unknown"),
                    "country_code": data.get("countryCode", "XX")
                }
    except Exception as e:
        logger.error(f"Geo lookup failed: {e}")
    return {"country": "Unknown", "country_code": "XX"}

@api_router.post("/track/visit")
async def track_visit(data: VisitorTrack, request: Request):
    """Track page visit (public endpoint)"""
    try:
        # Get client IP
        client_ip = request.client.host
        forwarded = request.headers.get("X-Forwarded-For")
        if forwarded:
            client_ip = forwarded.split(",")[0].strip()
        
        # Get geo data
        geo_data = await get_geo_from_ip(client_ip)
        
        # Create visit record
        visit = {
            "id": str(uuid.uuid4()),
            "page": data.page,
            "referrer": data.referrer or "",
            "user_agent": data.user_agent or request.headers.get("User-Agent", ""),
            "ip_hash": hashlib.md5(client_ip.encode()).hexdigest()[:16],  # Privacy: hash IP
            "country": geo_data["country"],
            "country_code": geo_data["country_code"],
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "date": datetime.now(timezone.utc).strftime("%Y-%m-%d")
        }
        
        await db.analytics_visits.insert_one(visit)
        
        # Update daily stats
        today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        await db.analytics_daily.update_one(
            {"date": today},
            {"$inc": {"page_views": 1}},
            upsert=True
        )
        
        # Count unique visitors
        existing = await db.analytics_daily.find_one({"date": today})
        if existing:
            visitors_set = set(existing.get("visitors_hashes", []))
            if visit["ip_hash"] not in visitors_set:
                await db.analytics_daily.update_one(
                    {"date": today},
                    {
                        "$inc": {"unique_visitors": 1},
                        "$push": {"visitors_hashes": visit["ip_hash"]}
                    }
                )
        else:
            await db.analytics_daily.update_one(
                {"date": today},
                {
                    "$set": {
                        "unique_visitors": 1,
                        "visitors_hashes": [visit["ip_hash"]]
                    }
                }
            )
        
        return {"status": "tracked"}
    except Exception as e:
        logger.error(f"Track visit error: {e}")
        return {"status": "error"}

@api_router.post("/track/download")
async def track_download_analytics(data: DownloadTrack, request: Request):
    """Track download (public endpoint)"""
    try:
        client_ip = request.client.host
        forwarded = request.headers.get("X-Forwarded-For")
        if forwarded:
            client_ip = forwarded.split(",")[0].strip()
        
        geo_data = await get_geo_from_ip(client_ip)
        
        # Get software name
        software = await db.software.find_one({"id": data.software_id}, {"name": 1})
        software_name = software.get("name", "Unknown") if software else "Unknown"
        
        download = {
            "id": str(uuid.uuid4()),
            "software_id": data.software_id,
            "software_name": software_name,
            "link_index": data.link_index,
            "ip_hash": hashlib.md5(client_ip.encode()).hexdigest()[:16],
            "country": geo_data["country"],
            "country_code": geo_data["country_code"],
            "referrer": request.headers.get("Referer", ""),
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "date": datetime.now(timezone.utc).strftime("%Y-%m-%d")
        }
        
        await db.analytics_downloads.insert_one(download)
        
        # Update daily stats
        today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        await db.analytics_daily.update_one(
            {"date": today},
            {"$inc": {"downloads": 1}},
            upsert=True
        )
        
        # Update software download count
        await db.software.update_one(
            {"id": data.software_id},
            {"$inc": {"downloads": 1}}
        )
        
        return {"status": "tracked"}
    except Exception as e:
        logger.error(f"Track download error: {e}")
        return {"status": "error"}

@api_router.get("/admin/analytics")
async def get_analytics(days: int = 30, admin = Depends(require_permission("analytics.view"))):
    """Get analytics dashboard data"""
    try:
        end_date = datetime.now(timezone.utc)
        start_date = end_date - timedelta(days=days)
        start_str = start_date.strftime("%Y-%m-%d")
        today = end_date.strftime("%Y-%m-%d")
        
        # Get total counts
        total_visitors = await db.analytics_daily.aggregate([
            {"$group": {"_id": None, "total": {"$sum": "$unique_visitors"}}}
        ]).to_list(1)
        
        total_page_views = await db.analytics_daily.aggregate([
            {"$group": {"_id": None, "total": {"$sum": "$page_views"}}}
        ]).to_list(1)
        
        total_downloads = await db.analytics_daily.aggregate([
            {"$group": {"_id": None, "total": {"$sum": "$downloads"}}}
        ]).to_list(1)
        
        # Today's stats
        today_stats = await db.analytics_daily.find_one({"date": today}, {"_id": 0})
        
        # Top countries (last 30 days)
        top_countries = await db.analytics_visits.aggregate([
            {"$match": {"date": {"$gte": start_str}}},
            {"$group": {"_id": "$country", "count": {"$sum": 1}}},
            {"$sort": {"count": -1}},
            {"$limit": 10}
        ]).to_list(10)
        
        # Top referrers (last 30 days)
        top_referrers = await db.analytics_visits.aggregate([
            {"$match": {"date": {"$gte": start_str}, "referrer": {"$ne": ""}}},
            {"$group": {"_id": "$referrer", "count": {"$sum": 1}}},
            {"$sort": {"count": -1}},
            {"$limit": 10}
        ]).to_list(10)
        
        # Top downloaded software
        top_software = await db.analytics_downloads.aggregate([
            {"$match": {"date": {"$gte": start_str}}},
            {"$group": {"_id": {"id": "$software_id", "name": "$software_name"}, "count": {"$sum": 1}}},
            {"$sort": {"count": -1}},
            {"$limit": 10}
        ]).to_list(10)
        
        # Daily visitors (last N days)
        daily_stats = await db.analytics_daily.find(
            {"date": {"$gte": start_str}},
            {"_id": 0, "date": 1, "unique_visitors": 1, "page_views": 1, "downloads": 1}
        ).sort("date", 1).to_list(days)
        
        return {
            "total_visitors": total_visitors[0]["total"] if total_visitors else 0,
            "total_page_views": total_page_views[0]["total"] if total_page_views else 0,
            "total_downloads": total_downloads[0]["total"] if total_downloads else 0,
            "visitors_today": today_stats.get("unique_visitors", 0) if today_stats else 0,
            "downloads_today": today_stats.get("downloads", 0) if today_stats else 0,
            "page_views_today": today_stats.get("page_views", 0) if today_stats else 0,
            "top_countries": [{"country": c["_id"], "count": c["count"]} for c in top_countries],
            "top_referrers": [{"referrer": r["_id"], "count": r["count"]} for r in top_referrers],
            "top_software": [{"name": s["_id"]["name"], "id": s["_id"]["id"], "count": s["count"]} for s in top_software],
            "daily_stats": daily_stats
        }
    except Exception as e:
        logger.error(f"Analytics error: {e}")
        raise HTTPException(status_code=500, detail="Failed to get analytics")

@api_router.get("/admin/analytics/downloads")
async def get_download_details(days: int = 7, admin = Depends(require_permission("analytics.view"))):
    """Get detailed download analytics"""
    end_date = datetime.now(timezone.utc)
    start_date = end_date - timedelta(days=days)
    start_str = start_date.strftime("%Y-%m-%d")
    
    # Downloads by country
    by_country = await db.analytics_downloads.aggregate([
        {"$match": {"date": {"$gte": start_str}}},
        {"$group": {"_id": "$country", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 20}
    ]).to_list(20)
    
    # Downloads by software
    by_software = await db.analytics_downloads.aggregate([
        {"$match": {"date": {"$gte": start_str}}},
        {"$group": {"_id": {"id": "$software_id", "name": "$software_name"}, "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 20}
    ]).to_list(20)
    
    # Recent downloads
    recent = await db.analytics_downloads.find(
        {}, {"_id": 0, "id": 0, "ip_hash": 0}
    ).sort("timestamp", -1).limit(50).to_list(50)
    
    return {
        "by_country": [{"country": c["_id"], "count": c["count"]} for c in by_country],
        "by_software": [{"name": s["_id"]["name"], "id": s["_id"]["id"], "count": s["count"]} for s in by_software],
        "recent_downloads": recent
    }

# ============ Activity Log Routes ============

@api_router.get("/admin/activity-logs")
async def get_activity_logs(
    page: int = 1,
    limit: int = 50,
    action: Optional[str] = None,
    resource_type: Optional[str] = None,
    admin_id: Optional[str] = None,
    admin = Depends(require_permission("system.view"))
):
    """Get activity logs with filtering"""
    query = {}
    
    if action:
        query["action"] = action
    if resource_type:
        query["resource_type"] = resource_type
    if admin_id:
        query["admin_id"] = admin_id
    
    skip = (page - 1) * limit
    
    logs = await db.activity_logs.find(query, {"_id": 0}).sort("timestamp", -1).skip(skip).limit(limit).to_list(limit)
    total = await db.activity_logs.count_documents(query)
    
    return {
        "logs": logs,
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit
    }

@api_router.get("/admin/activity-logs/summary")
async def get_activity_summary(days: int = 7, admin = Depends(require_permission("system.view"))):
    """Get activity summary for dashboard"""
    start_date = datetime.now(timezone.utc) - timedelta(days=days)
    start_str = start_date.isoformat()
    
    # Count by action type
    by_action = await db.activity_logs.aggregate([
        {"$match": {"timestamp": {"$gte": start_str}}},
        {"$group": {"_id": "$action", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]).to_list(20)
    
    # Count by resource type
    by_resource = await db.activity_logs.aggregate([
        {"$match": {"timestamp": {"$gte": start_str}}},
        {"$group": {"_id": "$resource_type", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]).to_list(20)
    
    # Count by admin
    by_admin = await db.activity_logs.aggregate([
        {"$match": {"timestamp": {"$gte": start_str}}},
        {"$group": {"_id": {"id": "$admin_id", "name": "$admin_name"}, "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 10}
    ]).to_list(10)
    
    # Recent activities
    recent = await db.activity_logs.find(
        {"timestamp": {"$gte": start_str}}, 
        {"_id": 0}
    ).sort("timestamp", -1).limit(10).to_list(10)
    
    total_today = await db.activity_logs.count_documents({
        "timestamp": {"$gte": datetime.now(timezone.utc).replace(hour=0, minute=0, second=0).isoformat()}
    })
    
    return {
        "total_today": total_today,
        "by_action": [{"action": a["_id"], "count": a["count"]} for a in by_action],
        "by_resource": [{"resource": r["_id"], "count": r["count"]} for r in by_resource],
        "by_admin": [{"admin_id": a["_id"]["id"], "admin_name": a["_id"]["name"], "count": a["count"]} for a in by_admin],
        "recent": recent
    }

# ============ Health Check ============

@api_router.get("/")
async def root():
    return {"message": "Clodex API", "version": "1.1.0"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy"}

# Include the router in the main app
app.include_router(api_router)

# Serve uploaded files
app.mount("/api/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    # Create admin if not exists
    admin = await db.admins.find_one({"email": "admin@clodex.net"}, {"_id": 0})
    if not admin:
        admin_user = {
            "id": str(uuid.uuid4()),
            "name": "Admin",
            "email": "admin@clodex.net",
            "password": hash_password("admin123"),
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.admins.insert_one(admin_user)
        logger.info("Admin created: admin@clodex.net / admin123")
    
    # Create default categories if not exists
    categories_count = await db.categories.count_documents({})
    if categories_count == 0:
        default_categories = [
            {"id": str(uuid.uuid4()), "name": "System Tools", "slug": "system", "icon": "Monitor", "count": 0},
            {"id": str(uuid.uuid4()), "name": "Security", "slug": "security", "icon": "Shield", "count": 0},
            {"id": str(uuid.uuid4()), "name": "Video Editing", "slug": "video", "icon": "Video", "count": 0},
            {"id": str(uuid.uuid4()), "name": "Graphics & Design", "slug": "design", "icon": "Palette", "count": 0},
            {"id": str(uuid.uuid4()), "name": "Office & Productivity", "slug": "office", "icon": "FileText", "count": 0},
            {"id": str(uuid.uuid4()), "name": "Compression", "slug": "compression", "icon": "Archive", "count": 0},
            {"id": str(uuid.uuid4()), "name": "Browsers", "slug": "browsers", "icon": "Globe", "count": 0},
            {"id": str(uuid.uuid4()), "name": "Download Managers", "slug": "download", "icon": "Download", "count": 0},
        ]
        await db.categories.insert_many(default_categories)
        logger.info("Default categories created")
    
    # Initialize AI settings if not exists
    ai_settings = await db.settings.find_one({"type": "ai"}, {"_id": 0})
    if not ai_settings:
        await db.settings.insert_one({
            "type": "ai",
            "enabled": False,
            "model": "gpt-4o",
            "provider": "openai"
        })
        logger.info("AI settings initialized")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
