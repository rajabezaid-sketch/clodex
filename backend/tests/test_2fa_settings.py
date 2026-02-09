"""
Test suite for 2FA and Settings APIs
Tests: 2FA setup (TOTP/Email), Site Settings, Security Settings, Email Settings
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestAdminAuth:
    """Admin authentication tests"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        """Get admin token for authenticated requests"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": "admin@clodex.net",
            "password": "admin123"
        })
        assert response.status_code == 200, f"Login failed: {response.text}"
        data = response.json()
        assert "token" in data
        return data["token"]
    
    def test_admin_login_success(self):
        """Test admin login returns token and admin info"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": "admin@clodex.net",
            "password": "admin123"
        })
        assert response.status_code == 200
        data = response.json()
        assert "token" in data
        assert "admin" in data
        assert data["admin"]["email"] == "admin@clodex.net"
        # Check 2FA fields are present
        assert "two_fa_enabled" in data["admin"]
        assert "two_fa_methods" in data["admin"]
    
    def test_admin_login_with_remember_device(self):
        """Test admin login with remember_device flag"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": "admin@clodex.net",
            "password": "admin123",
            "remember_device": True
        })
        assert response.status_code == 200
        data = response.json()
        assert "token" in data
        # device_token may be null if 2FA not enabled
        assert "device_token" in data


class Test2FAStatus:
    """2FA Status API tests"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": "admin@clodex.net",
            "password": "admin123"
        })
        return response.json()["token"]
    
    def test_get_2fa_status(self, admin_token):
        """Test getting 2FA status"""
        response = requests.get(
            f"{BASE_URL}/api/admin/2fa/status",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "enabled" in data
        assert "methods" in data
        assert "totp_configured" in data
        assert isinstance(data["methods"], list)
    
    def test_2fa_status_unauthorized(self):
        """Test 2FA status without auth returns 401 or 403"""
        response = requests.get(f"{BASE_URL}/api/admin/2fa/status")
        assert response.status_code in [401, 403]


class Test2FASetup:
    """2FA Setup API tests"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": "admin@clodex.net",
            "password": "admin123"
        })
        return response.json()["token"]
    
    def test_setup_totp_returns_qr_code(self, admin_token):
        """Test TOTP setup returns secret and QR code"""
        response = requests.post(
            f"{BASE_URL}/api/admin/2fa/setup/totp",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "secret" in data
        assert "qr_code" in data
        # QR code should be base64 PNG
        assert data["qr_code"].startswith("data:image/png;base64,")
        # Secret should be valid base32
        assert len(data["secret"]) >= 16
    
    def test_enable_email_2fa(self, admin_token):
        """Test enabling email 2FA"""
        response = requests.post(
            f"{BASE_URL}/api/admin/2fa/setup/email",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert "methods" in data
        assert "email" in data["methods"]
    
    def test_disable_email_2fa(self, admin_token):
        """Test disabling email 2FA"""
        # First enable it
        requests.post(
            f"{BASE_URL}/api/admin/2fa/setup/email",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        
        # Then disable it
        response = requests.delete(
            f"{BASE_URL}/api/admin/2fa/disable/email",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert "methods" in data
        assert "email" not in data["methods"]


class TestTrustedDevices:
    """Trusted Devices API tests"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": "admin@clodex.net",
            "password": "admin123"
        })
        return response.json()["token"]
    
    def test_get_trusted_devices(self, admin_token):
        """Test getting trusted devices list"""
        response = requests.get(
            f"{BASE_URL}/api/admin/trusted-devices",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)


class TestSiteSettings:
    """Site Settings API tests"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": "admin@clodex.net",
            "password": "admin123"
        })
        return response.json()["token"]
    
    def test_get_site_settings(self, admin_token):
        """Test getting all site settings"""
        response = requests.get(
            f"{BASE_URL}/api/admin/site-settings",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        # Check general settings
        assert "general" in data
        assert "site_name" in data["general"]
        assert "site_description" in data["general"]
        assert "seo_keywords" in data["general"]
        assert "contact_email" in data["general"]
        assert "social_twitter" in data["general"]
        assert "social_facebook" in data["general"]
        assert "social_github" in data["general"]
        assert "footer_text" in data["general"]
        
        # Check security settings
        assert "security" in data
        assert "two_fa_required_for_login" in data["security"]
        assert "two_fa_required_for_sensitive" in data["security"]
        assert "session_timeout_hours" in data["security"]
        assert "max_login_attempts" in data["security"]
        
        # Check email settings
        assert "email" in data
        assert "smtp_host" in data["email"]
        assert "smtp_port" in data["email"]
        assert "smtp_configured" in data["email"]
    
    def test_update_general_settings(self, admin_token):
        """Test updating general settings"""
        response = requests.put(
            f"{BASE_URL}/api/admin/site-settings/general",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "site_name": "Clodex Test",
                "site_description": "Test description"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        
        # Verify the update
        verify_response = requests.get(
            f"{BASE_URL}/api/admin/site-settings",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        verify_data = verify_response.json()
        assert verify_data["general"]["site_name"] == "Clodex Test"
        
        # Restore original
        requests.put(
            f"{BASE_URL}/api/admin/site-settings/general",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={"site_name": "Clodex"}
        )
    
    def test_update_security_settings(self, admin_token):
        """Test updating security settings"""
        response = requests.put(
            f"{BASE_URL}/api/admin/site-settings/security",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "two_fa_required_for_login": False,
                "two_fa_required_for_sensitive": True,
                "session_timeout_hours": 24,
                "max_login_attempts": 5
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
    
    def test_site_settings_unauthorized(self):
        """Test site settings without auth returns 401 or 403"""
        response = requests.get(f"{BASE_URL}/api/admin/site-settings")
        assert response.status_code in [401, 403]


class TestAISettings:
    """AI Settings API tests"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": "admin@clodex.net",
            "password": "admin123"
        })
        return response.json()["token"]
    
    def test_get_ai_settings(self, admin_token):
        """Test getting AI settings"""
        response = requests.get(
            f"{BASE_URL}/api/admin/ai/settings",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "enabled" in data


class TestHealthAndBasicAPIs:
    """Basic API health tests"""
    
    def test_health_endpoint(self):
        """Test health endpoint"""
        response = requests.get(f"{BASE_URL}/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
    
    def test_categories_endpoint(self):
        """Test categories endpoint"""
        response = requests.get(f"{BASE_URL}/api/categories")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
    
    def test_software_endpoint(self):
        """Test software endpoint"""
        response = requests.get(f"{BASE_URL}/api/software")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
