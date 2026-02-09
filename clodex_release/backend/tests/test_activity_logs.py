"""
Test Activity Logs API endpoints
Tests the new Activity Log feature for tracking admin actions
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://clodex-admin.preview.emergentagent.com')

class TestActivityLogs:
    """Activity Log endpoint tests"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Login and get auth token"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": "admin@clodex.net",
            "password": "admin123"
        })
        assert response.status_code == 200, f"Login failed: {response.text}"
        data = response.json()
        assert "token" in data, "No token in login response"
        self.token = data["token"]
        self.headers = {"Authorization": f"Bearer {self.token}"}
    
    def test_get_activity_logs(self):
        """Test GET /api/admin/activity-logs returns logs"""
        response = requests.get(f"{BASE_URL}/api/admin/activity-logs", headers=self.headers)
        assert response.status_code == 200, f"Failed to get activity logs: {response.text}"
        
        data = response.json()
        assert "logs" in data, "Response missing 'logs' field"
        assert "total" in data, "Response missing 'total' field"
        assert "page" in data, "Response missing 'page' field"
        assert "pages" in data, "Response missing 'pages' field"
        
        # Verify logs structure
        if data["logs"]:
            log = data["logs"][0]
            assert "admin_id" in log, "Log missing admin_id"
            assert "admin_name" in log, "Log missing admin_name"
            assert "action" in log, "Log missing action"
            assert "resource_type" in log, "Log missing resource_type"
            assert "timestamp" in log, "Log missing timestamp"
    
    def test_activity_logs_filter_by_action(self):
        """Test filtering activity logs by action type"""
        response = requests.get(
            f"{BASE_URL}/api/admin/activity-logs?action=login", 
            headers=self.headers
        )
        assert response.status_code == 200
        
        data = response.json()
        # All returned logs should have action=login
        for log in data.get("logs", []):
            assert log.get("action") == "login", f"Expected action=login, got {log.get('action')}"
    
    def test_activity_logs_filter_by_resource_type(self):
        """Test filtering activity logs by resource type"""
        response = requests.get(
            f"{BASE_URL}/api/admin/activity-logs?resource_type=auth", 
            headers=self.headers
        )
        assert response.status_code == 200
        
        data = response.json()
        # All returned logs should have resource_type=auth
        for log in data.get("logs", []):
            assert log.get("resource_type") == "auth", f"Expected resource_type=auth, got {log.get('resource_type')}"
    
    def test_activity_logs_pagination(self):
        """Test activity logs pagination"""
        response = requests.get(
            f"{BASE_URL}/api/admin/activity-logs?page=1&limit=5", 
            headers=self.headers
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["page"] == 1
        assert len(data.get("logs", [])) <= 5, "Returned more logs than limit"
    
    def test_activity_logs_summary(self):
        """Test GET /api/admin/activity-logs/summary"""
        response = requests.get(
            f"{BASE_URL}/api/admin/activity-logs/summary", 
            headers=self.headers
        )
        assert response.status_code == 200
        
        data = response.json()
        assert "total_today" in data, "Summary missing total_today"
        assert "by_action" in data, "Summary missing by_action"
        assert "by_resource" in data, "Summary missing by_resource"
        assert "by_admin" in data, "Summary missing by_admin"
        assert "recent" in data, "Summary missing recent"
    
    def test_activity_logs_unauthorized(self):
        """Test activity logs requires authentication"""
        response = requests.get(f"{BASE_URL}/api/admin/activity-logs")
        assert response.status_code in [401, 403], "Should require authentication"


class TestCategoriesAPI:
    """Categories endpoint tests"""
    
    def test_get_categories(self):
        """Test GET /api/categories returns categories"""
        response = requests.get(f"{BASE_URL}/api/categories")
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list), "Categories should be a list"
        assert len(data) > 0, "Should have at least one category"
        
        # Verify category structure
        category = data[0]
        assert "id" in category, "Category missing id"
        assert "name" in category, "Category missing name"
        assert "slug" in category, "Category missing slug"
        assert "icon" in category, "Category missing icon"


class TestSoftwareAPI:
    """Software endpoint tests"""
    
    def test_get_software(self):
        """Test GET /api/software returns software list"""
        response = requests.get(f"{BASE_URL}/api/software")
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list), "Software should be a list"
    
    def test_get_software_by_category(self):
        """Test filtering software by category"""
        # First get categories
        cat_response = requests.get(f"{BASE_URL}/api/categories")
        categories = cat_response.json()
        
        if categories:
            category_slug = categories[0]["slug"]
            response = requests.get(f"{BASE_URL}/api/software?category={category_slug}")
            assert response.status_code == 200


class TestAdminStats:
    """Admin stats endpoint tests"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Login and get auth token"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": "admin@clodex.net",
            "password": "admin123"
        })
        assert response.status_code == 200
        data = response.json()
        self.token = data["token"]
        self.headers = {"Authorization": f"Bearer {self.token}"}
    
    def test_get_admin_stats(self):
        """Test GET /api/admin/stats returns dashboard stats"""
        response = requests.get(f"{BASE_URL}/api/admin/stats", headers=self.headers)
        assert response.status_code == 200
        
        data = response.json()
        assert "total_software" in data
        assert "total_downloads" in data
        assert "total_categories" in data
        assert "total_comments" in data
        assert "pending_comments" in data


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
