"""
Test suite for Clodex Software Requests API
Tests the new Request Program feature including:
- Public request submission
- Admin request management (list, approve, reject, delete)
"""
import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://clodex-admin.preview.emergentagent.com')

class TestPublicRequestAPI:
    """Test public software request submission"""
    
    def test_create_request_success(self):
        """Test creating a new software request"""
        request_data = {
            "software_name": f"TEST_Software_{uuid.uuid4().hex[:8]}",
            "requester_name": "Test User",
            "email": "test@example.com",
            "description": "Testing the request feature",
            "official_url": "https://example.com"
        }
        
        response = requests.post(f"{BASE_URL}/api/requests", json=request_data)
        assert response.status_code == 200
        
        data = response.json()
        assert "id" in data
        assert data["software_name"] == request_data["software_name"]
        assert data["requester_name"] == request_data["requester_name"]
        assert data["email"] == request_data["email"]
        assert data["status"] == "pending"
        
        # Store for cleanup
        self.created_request_id = data["id"]
        return data["id"]
    
    def test_create_request_minimal(self):
        """Test creating request with only required field"""
        request_data = {
            "software_name": f"TEST_MinimalRequest_{uuid.uuid4().hex[:8]}"
        }
        
        response = requests.post(f"{BASE_URL}/api/requests", json=request_data)
        assert response.status_code == 200
        
        data = response.json()
        assert data["software_name"] == request_data["software_name"]
        assert data["status"] == "pending"
        assert data["requester_name"] == ""
        assert data["email"] == ""


class TestAdminRequestAPI:
    """Test admin request management"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get admin token before each test"""
        login_response = requests.post(
            f"{BASE_URL}/api/admin/login",
            json={"email": "admin@clodex.net", "password": "admin123"}
        )
        assert login_response.status_code == 200
        self.token = login_response.json()["token"]
        self.headers = {"Authorization": f"Bearer {self.token}"}
    
    def test_admin_login(self):
        """Test admin login works"""
        response = requests.post(
            f"{BASE_URL}/api/admin/login",
            json={"email": "admin@clodex.net", "password": "admin123"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "token" in data
        assert "admin" in data
        assert data["admin"]["email"] == "admin@clodex.net"
    
    def test_get_all_requests(self):
        """Test getting all requests as admin"""
        response = requests.get(f"{BASE_URL}/api/admin/requests", headers=self.headers)
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list)
    
    def test_get_requests_by_status(self):
        """Test filtering requests by status"""
        response = requests.get(
            f"{BASE_URL}/api/admin/requests?status=pending",
            headers=self.headers
        )
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list)
        # All returned requests should be pending
        for req in data:
            assert req["status"] == "pending"
    
    def test_update_request_status_approve(self):
        """Test approving a request"""
        # First create a request
        request_data = {"software_name": f"TEST_ApproveTest_{uuid.uuid4().hex[:8]}"}
        create_response = requests.post(f"{BASE_URL}/api/requests", json=request_data)
        request_id = create_response.json()["id"]
        
        # Approve it
        response = requests.put(
            f"{BASE_URL}/api/admin/requests/{request_id}?status=approved",
            headers=self.headers
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["status"] == "approved"
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/admin/requests/{request_id}", headers=self.headers)
    
    def test_update_request_status_reject(self):
        """Test rejecting a request"""
        # First create a request
        request_data = {"software_name": f"TEST_RejectTest_{uuid.uuid4().hex[:8]}"}
        create_response = requests.post(f"{BASE_URL}/api/requests", json=request_data)
        request_id = create_response.json()["id"]
        
        # Reject it
        response = requests.put(
            f"{BASE_URL}/api/admin/requests/{request_id}?status=rejected",
            headers=self.headers
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["status"] == "rejected"
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/admin/requests/{request_id}", headers=self.headers)
    
    def test_update_request_status_complete(self):
        """Test marking a request as completed"""
        # First create a request
        request_data = {"software_name": f"TEST_CompleteTest_{uuid.uuid4().hex[:8]}"}
        create_response = requests.post(f"{BASE_URL}/api/requests", json=request_data)
        request_id = create_response.json()["id"]
        
        # Mark as completed
        response = requests.put(
            f"{BASE_URL}/api/admin/requests/{request_id}?status=completed",
            headers=self.headers
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["status"] == "completed"
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/admin/requests/{request_id}", headers=self.headers)
    
    def test_delete_request(self):
        """Test deleting a request"""
        # First create a request
        request_data = {"software_name": f"TEST_DeleteTest_{uuid.uuid4().hex[:8]}"}
        create_response = requests.post(f"{BASE_URL}/api/requests", json=request_data)
        request_id = create_response.json()["id"]
        
        # Delete it
        response = requests.delete(
            f"{BASE_URL}/api/admin/requests/{request_id}",
            headers=self.headers
        )
        assert response.status_code == 200
        assert response.json()["message"] == "Request deleted"
        
        # Verify it's gone - should get 404
        get_response = requests.get(f"{BASE_URL}/api/admin/requests", headers=self.headers)
        requests_list = get_response.json()
        assert not any(r["id"] == request_id for r in requests_list)
    
    def test_admin_stats_includes_requests(self):
        """Test that admin stats include request counts"""
        response = requests.get(f"{BASE_URL}/api/admin/stats", headers=self.headers)
        assert response.status_code == 200
        
        data = response.json()
        assert "total_requests" in data
        assert "pending_requests" in data
        assert isinstance(data["total_requests"], int)
        assert isinstance(data["pending_requests"], int)


class TestRequestAPIEdgeCases:
    """Test edge cases and error handling"""
    
    def test_create_request_empty_name(self):
        """Test creating request with empty software name"""
        request_data = {"software_name": ""}
        response = requests.post(f"{BASE_URL}/api/requests", json=request_data)
        # Should still work but with empty name (validation is on frontend)
        assert response.status_code == 200
    
    def test_unauthorized_admin_access(self):
        """Test accessing admin endpoints without token"""
        response = requests.get(f"{BASE_URL}/api/admin/requests")
        assert response.status_code in [401, 403]
    
    def test_invalid_token(self):
        """Test accessing admin endpoints with invalid token"""
        headers = {"Authorization": "Bearer invalid_token"}
        response = requests.get(f"{BASE_URL}/api/admin/requests", headers=headers)
        assert response.status_code == 401


class TestNavigationLinks:
    """Test that navigation links work correctly"""
    
    def test_health_endpoint(self):
        """Test API health check"""
        response = requests.get(f"{BASE_URL}/api/health")
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"
    
    def test_categories_endpoint(self):
        """Test categories endpoint"""
        response = requests.get(f"{BASE_URL}/api/categories")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
    
    def test_software_endpoint(self):
        """Test software list endpoint"""
        response = requests.get(f"{BASE_URL}/api/software")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
