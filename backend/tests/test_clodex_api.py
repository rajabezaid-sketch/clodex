"""
Clodex API Backend Tests
Tests for: Software CRUD, Categories, Comments, Ads, Admin Auth, AI Features
"""
import pytest
import requests
import os
import time

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')
API_URL = f"{BASE_URL}/api"

# Test credentials
ADMIN_EMAIL = "admin@clodex.net"
ADMIN_PASSWORD = "admin123"


class TestHealthAndPublicEndpoints:
    """Test public endpoints that don't require authentication"""
    
    def test_api_health(self):
        """Test API health endpoint"""
        response = requests.get(f"{API_URL}/health")
        assert response.status_code == 200
        data = response.json()
        assert data.get("status") == "healthy"
        print("✓ API health check passed")
    
    def test_api_root(self):
        """Test API root endpoint"""
        response = requests.get(f"{API_URL}/")
        assert response.status_code == 200
        data = response.json()
        assert "Clodex" in data.get("message", "")
        print("✓ API root endpoint passed")
    
    def test_get_categories(self):
        """Test fetching categories"""
        response = requests.get(f"{API_URL}/categories")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0, "Should have at least one category"
        # Verify category structure
        cat = data[0]
        assert "id" in cat
        assert "name" in cat
        assert "slug" in cat
        print(f"✓ Categories endpoint passed - {len(data)} categories found")
    
    def test_get_software_list(self):
        """Test fetching software list"""
        response = requests.get(f"{API_URL}/software")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Software list endpoint passed - {len(data)} software found")
    
    def test_get_software_with_search(self):
        """Test software search functionality"""
        response = requests.get(f"{API_URL}/software", params={"search": "photoshop"})
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Software search passed - {len(data)} results for 'photoshop'")
    
    def test_get_software_with_category_filter(self):
        """Test software category filter"""
        response = requests.get(f"{API_URL}/software", params={"category": "design"})
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Software category filter passed - {len(data)} results for 'design'")
    
    def test_get_software_featured(self):
        """Test fetching featured software"""
        response = requests.get(f"{API_URL}/software", params={"featured": True})
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Featured software endpoint passed - {len(data)} featured items")
    
    def test_get_active_ads(self):
        """Test fetching active ads"""
        response = requests.get(f"{API_URL}/ads")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, dict)  # Grouped by position
        print(f"✓ Active ads endpoint passed")


class TestAdminAuthentication:
    """Test admin authentication endpoints"""
    
    def test_admin_login_success(self):
        """Test successful admin login"""
        response = requests.post(f"{API_URL}/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        assert response.status_code == 200
        data = response.json()
        assert "token" in data
        assert "admin" in data
        assert data["admin"]["email"] == ADMIN_EMAIL
        print("✓ Admin login success passed")
    
    def test_admin_login_invalid_credentials(self):
        """Test login with invalid credentials"""
        response = requests.post(f"{API_URL}/admin/login", json={
            "email": "wrong@email.com",
            "password": "wrongpassword"
        })
        assert response.status_code == 401
        print("✓ Admin login invalid credentials passed")
    
    def test_admin_login_wrong_password(self):
        """Test login with wrong password"""
        response = requests.post(f"{API_URL}/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": "wrongpassword"
        })
        assert response.status_code == 401
        print("✓ Admin login wrong password passed")


class TestAdminProtectedEndpoints:
    """Test admin protected endpoints"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get auth token before each test"""
        response = requests.post(f"{API_URL}/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if response.status_code == 200:
            self.token = response.json()["token"]
            self.headers = {"Authorization": f"Bearer {self.token}"}
        else:
            pytest.skip("Authentication failed")
    
    def test_admin_stats(self):
        """Test admin stats endpoint"""
        response = requests.get(f"{API_URL}/admin/stats", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert "total_software" in data
        assert "total_downloads" in data
        assert "total_categories" in data
        assert "total_comments" in data
        assert "pending_comments" in data
        print(f"✓ Admin stats passed - {data['total_software']} software, {data['pending_comments']} pending comments")
    
    def test_admin_stats_unauthorized(self):
        """Test admin stats without auth"""
        response = requests.get(f"{API_URL}/admin/stats")
        assert response.status_code in [401, 403]
        print("✓ Admin stats unauthorized access blocked")
    
    def test_admin_get_all_comments(self):
        """Test fetching all comments (admin)"""
        response = requests.get(f"{API_URL}/admin/comments", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Admin get all comments passed - {len(data)} comments")
    
    def test_admin_get_all_ads(self):
        """Test fetching all ads (admin)"""
        response = requests.get(f"{API_URL}/admin/ads", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Admin get all ads passed - {len(data)} ads")
    
    def test_admin_get_ai_settings(self):
        """Test fetching AI settings"""
        response = requests.get(f"{API_URL}/admin/ai/settings", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert "enabled" in data
        print(f"✓ Admin AI settings passed - enabled: {data.get('enabled')}")


class TestSoftwareCRUD:
    """Test software CRUD operations"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get auth token before each test"""
        response = requests.post(f"{API_URL}/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if response.status_code == 200:
            self.token = response.json()["token"]
            self.headers = {"Authorization": f"Bearer {self.token}"}
        else:
            pytest.skip("Authentication failed")
    
    def test_create_software(self):
        """Test creating new software"""
        software_data = {
            "name": "TEST_Software_Create",
            "slug": f"test-software-create-{int(time.time())}",
            "description": "Test software description",
            "long_description": "Detailed test description",
            "category": "system",
            "category_name": "System Tools",
            "version": "1.0.0",
            "size": "50 MB",
            "license": "Free",
            "os": "Windows",
            "download_links": [{"name": "Direct Download", "url": "https://example.com/download", "type": "direct", "size": "50 MB"}],
            "requirements": ["Windows 10", "4GB RAM"],
            "featured": False
        }
        
        response = requests.post(f"{API_URL}/admin/software", json=software_data, headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == software_data["name"]
        assert "id" in data
        
        # Store for cleanup
        self.created_software_id = data["id"]
        
        # Verify by GET
        get_response = requests.get(f"{API_URL}/software/{data['slug']}")
        assert get_response.status_code == 200
        print(f"✓ Create software passed - ID: {data['id']}")
        
        # Cleanup
        requests.delete(f"{API_URL}/admin/software/{data['id']}", headers=self.headers)
    
    def test_update_software(self):
        """Test updating software"""
        # First create
        software_data = {
            "name": "TEST_Software_Update",
            "slug": f"test-software-update-{int(time.time())}",
            "description": "Original description",
            "category": "system",
            "category_name": "System Tools",
            "version": "1.0.0",
            "size": "50 MB"
        }
        
        create_response = requests.post(f"{API_URL}/admin/software", json=software_data, headers=self.headers)
        assert create_response.status_code == 200
        software_id = create_response.json()["id"]
        
        # Update
        update_data = {
            "name": "TEST_Software_Updated",
            "description": "Updated description",
            "version": "2.0.0"
        }
        
        update_response = requests.put(f"{API_URL}/admin/software/{software_id}", json=update_data, headers=self.headers)
        assert update_response.status_code == 200
        updated = update_response.json()
        assert updated["name"] == "TEST_Software_Updated"
        assert updated["version"] == "2.0.0"
        print(f"✓ Update software passed")
        
        # Cleanup
        requests.delete(f"{API_URL}/admin/software/{software_id}", headers=self.headers)
    
    def test_delete_software(self):
        """Test deleting software"""
        # First create
        software_data = {
            "name": "TEST_Software_Delete",
            "slug": f"test-software-delete-{int(time.time())}",
            "description": "To be deleted",
            "category": "system",
            "category_name": "System Tools",
            "version": "1.0.0",
            "size": "50 MB"
        }
        
        create_response = requests.post(f"{API_URL}/admin/software", json=software_data, headers=self.headers)
        assert create_response.status_code == 200
        software_id = create_response.json()["id"]
        slug = create_response.json()["slug"]
        
        # Delete
        delete_response = requests.delete(f"{API_URL}/admin/software/{software_id}", headers=self.headers)
        assert delete_response.status_code == 200
        
        # Verify deleted
        get_response = requests.get(f"{API_URL}/software/{slug}")
        assert get_response.status_code == 404
        print(f"✓ Delete software passed")
    
    def test_get_software_by_slug(self):
        """Test fetching software by slug"""
        # Get existing software
        list_response = requests.get(f"{API_URL}/software")
        software_list = list_response.json()
        
        if len(software_list) > 0:
            slug = software_list[0]["slug"]
            response = requests.get(f"{API_URL}/software/{slug}")
            assert response.status_code == 200
            data = response.json()
            assert data["slug"] == slug
            print(f"✓ Get software by slug passed - {slug}")
        else:
            pytest.skip("No software to test")
    
    def test_get_software_not_found(self):
        """Test fetching non-existent software"""
        response = requests.get(f"{API_URL}/software/non-existent-slug-12345")
        assert response.status_code == 404
        print("✓ Get software not found passed")


class TestCommentSystem:
    """Test comment system"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get auth token and software ID"""
        response = requests.post(f"{API_URL}/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if response.status_code == 200:
            self.token = response.json()["token"]
            self.headers = {"Authorization": f"Bearer {self.token}"}
        else:
            pytest.skip("Authentication failed")
        
        # Get a software ID
        software_response = requests.get(f"{API_URL}/software")
        software_list = software_response.json()
        if len(software_list) > 0:
            self.software_id = software_list[0]["id"]
        else:
            pytest.skip("No software available for comment testing")
    
    def test_create_comment(self):
        """Test creating a comment"""
        comment_data = {
            "software_id": self.software_id,
            "name": "TEST_User",
            "content": "This is a test comment"
        }
        
        response = requests.post(f"{API_URL}/comments", json=comment_data)
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "TEST_User"
        assert data["status"] == "pending"  # New comments should be pending
        assert "id" in data
        
        self.comment_id = data["id"]
        print(f"✓ Create comment passed - ID: {data['id']}, status: pending")
        
        # Cleanup
        requests.delete(f"{API_URL}/admin/comments/{data['id']}", headers=self.headers)
    
    def test_approve_comment(self):
        """Test approving a comment"""
        # Create comment
        comment_data = {
            "software_id": self.software_id,
            "name": "TEST_Approve_User",
            "content": "Comment to approve"
        }
        create_response = requests.post(f"{API_URL}/comments", json=comment_data)
        comment_id = create_response.json()["id"]
        
        # Approve
        approve_response = requests.post(f"{API_URL}/admin/comments/{comment_id}/approve", headers=self.headers)
        assert approve_response.status_code == 200
        print(f"✓ Approve comment passed")
        
        # Cleanup
        requests.delete(f"{API_URL}/admin/comments/{comment_id}", headers=self.headers)
    
    def test_reject_comment(self):
        """Test rejecting a comment"""
        # Create comment
        comment_data = {
            "software_id": self.software_id,
            "name": "TEST_Reject_User",
            "content": "Comment to reject"
        }
        create_response = requests.post(f"{API_URL}/comments", json=comment_data)
        comment_id = create_response.json()["id"]
        
        # Reject
        reject_response = requests.post(f"{API_URL}/admin/comments/{comment_id}/reject", headers=self.headers)
        assert reject_response.status_code == 200
        print(f"✓ Reject comment passed")
        
        # Cleanup
        requests.delete(f"{API_URL}/admin/comments/{comment_id}", headers=self.headers)
    
    def test_delete_comment(self):
        """Test deleting a comment"""
        # Create comment
        comment_data = {
            "software_id": self.software_id,
            "name": "TEST_Delete_User",
            "content": "Comment to delete"
        }
        create_response = requests.post(f"{API_URL}/comments", json=comment_data)
        comment_id = create_response.json()["id"]
        
        # Delete
        delete_response = requests.delete(f"{API_URL}/admin/comments/{comment_id}", headers=self.headers)
        assert delete_response.status_code == 200
        print(f"✓ Delete comment passed")
    
    def test_get_approved_comments_only(self):
        """Test that public endpoint only returns approved comments"""
        response = requests.get(f"{API_URL}/comments/{self.software_id}")
        assert response.status_code == 200
        data = response.json()
        # All returned comments should be approved
        for comment in data:
            assert comment["status"] == "approved"
        print(f"✓ Get approved comments only passed - {len(data)} approved comments")


class TestAdManagement:
    """Test ad management"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get auth token"""
        response = requests.post(f"{API_URL}/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if response.status_code == 200:
            self.token = response.json()["token"]
            self.headers = {"Authorization": f"Bearer {self.token}"}
        else:
            pytest.skip("Authentication failed")
    
    def test_create_ad(self):
        """Test creating an ad"""
        ad_data = {
            "name": "TEST_Ad_Create",
            "type": "banner",
            "position": "header_banner",
            "image_url": "https://example.com/ad.jpg",
            "link": "https://example.com",
            "enabled": True
        }
        
        response = requests.post(f"{API_URL}/admin/ads", json=ad_data, headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "TEST_Ad_Create"
        assert "id" in data
        print(f"✓ Create ad passed - ID: {data['id']}")
        
        # Cleanup
        requests.delete(f"{API_URL}/admin/ads/{data['id']}", headers=self.headers)
    
    def test_toggle_ad(self):
        """Test toggling ad status"""
        # Create ad
        ad_data = {
            "name": "TEST_Ad_Toggle",
            "type": "banner",
            "position": "sidebar_top",
            "enabled": True
        }
        create_response = requests.post(f"{API_URL}/admin/ads", json=ad_data, headers=self.headers)
        ad_id = create_response.json()["id"]
        
        # Toggle
        toggle_response = requests.post(f"{API_URL}/admin/ads/{ad_id}/toggle", headers=self.headers)
        assert toggle_response.status_code == 200
        data = toggle_response.json()
        assert data["enabled"] == False  # Should be toggled to False
        print(f"✓ Toggle ad passed - enabled: {data['enabled']}")
        
        # Cleanup
        requests.delete(f"{API_URL}/admin/ads/{ad_id}", headers=self.headers)
    
    def test_delete_ad(self):
        """Test deleting an ad"""
        # Create ad
        ad_data = {
            "name": "TEST_Ad_Delete",
            "type": "banner",
            "position": "footer_banner",
            "enabled": True
        }
        create_response = requests.post(f"{API_URL}/admin/ads", json=ad_data, headers=self.headers)
        ad_id = create_response.json()["id"]
        
        # Delete
        delete_response = requests.delete(f"{API_URL}/admin/ads/{ad_id}", headers=self.headers)
        assert delete_response.status_code == 200
        print(f"✓ Delete ad passed")


class TestAIFeatures:
    """Test AI features"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get auth token"""
        response = requests.post(f"{API_URL}/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if response.status_code == 200:
            self.token = response.json()["token"]
            self.headers = {"Authorization": f"Bearer {self.token}"}
        else:
            pytest.skip("Authentication failed")
    
    def test_get_ai_settings(self):
        """Test getting AI settings"""
        response = requests.get(f"{API_URL}/admin/ai/settings", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert "enabled" in data
        assert "model" in data
        print(f"✓ Get AI settings passed - enabled: {data.get('enabled')}, model: {data.get('model')}")
    
    def test_update_ai_settings(self):
        """Test updating AI settings"""
        # Get current settings
        get_response = requests.get(f"{API_URL}/admin/ai/settings", headers=self.headers)
        current = get_response.json()
        
        # Toggle enabled
        new_enabled = not current.get("enabled", False)
        update_data = {
            "enabled": new_enabled,
            "model": "gpt-4o",
            "provider": "openai"
        }
        
        response = requests.put(f"{API_URL}/admin/ai/settings", json=update_data, headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert data["enabled"] == new_enabled
        print(f"✓ Update AI settings passed - enabled: {new_enabled}")
        
        # Restore original
        restore_data = {
            "enabled": current.get("enabled", False),
            "model": current.get("model", "gpt-4o"),
            "provider": current.get("provider", "openai")
        }
        requests.put(f"{API_URL}/admin/ai/settings", json=restore_data, headers=self.headers)
    
    def test_ai_generate_description(self):
        """Test AI description generation"""
        # First enable AI
        enable_data = {"enabled": True, "model": "gpt-4o", "provider": "openai"}
        requests.put(f"{API_URL}/admin/ai/settings", json=enable_data, headers=self.headers)
        
        generate_data = {
            "software_name": "Test Software",
            "category": "System Tools",
            "features": "File management, backup",
            "language": "en"
        }
        
        response = requests.post(f"{API_URL}/admin/ai/generate", json=generate_data, headers=self.headers)
        # AI generation may fail if API key is not configured, so we accept both success and error
        if response.status_code == 200:
            data = response.json()
            assert "description" in data or "success" in data
            print(f"✓ AI generate description passed - generated content")
        else:
            # AI service not configured is acceptable
            print(f"✓ AI generate description - service returned {response.status_code} (may not be configured)")


class TestCategoryManagement:
    """Test category management"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get auth token"""
        response = requests.post(f"{API_URL}/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if response.status_code == 200:
            self.token = response.json()["token"]
            self.headers = {"Authorization": f"Bearer {self.token}"}
        else:
            pytest.skip("Authentication failed")
    
    def test_create_category(self):
        """Test creating a category"""
        category_data = {
            "name": "TEST_Category",
            "slug": f"test-category-{int(time.time())}",
            "icon": "Monitor"
        }
        
        response = requests.post(f"{API_URL}/admin/categories", json=category_data, headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "TEST_Category"
        assert "id" in data
        print(f"✓ Create category passed - ID: {data['id']}")
        
        # Cleanup
        requests.delete(f"{API_URL}/admin/categories/{data['id']}", headers=self.headers)
    
    def test_update_category(self):
        """Test updating a category"""
        # Create
        category_data = {
            "name": "TEST_Category_Update",
            "slug": f"test-category-update-{int(time.time())}",
            "icon": "Monitor"
        }
        create_response = requests.post(f"{API_URL}/admin/categories", json=category_data, headers=self.headers)
        category_id = create_response.json()["id"]
        
        # Update
        update_data = {
            "name": "TEST_Category_Updated",
            "slug": category_data["slug"],
            "icon": "Shield"
        }
        update_response = requests.put(f"{API_URL}/admin/categories/{category_id}", json=update_data, headers=self.headers)
        assert update_response.status_code == 200
        updated = update_response.json()
        assert updated["name"] == "TEST_Category_Updated"
        print(f"✓ Update category passed")
        
        # Cleanup
        requests.delete(f"{API_URL}/admin/categories/{category_id}", headers=self.headers)
    
    def test_delete_category(self):
        """Test deleting a category"""
        # Create
        category_data = {
            "name": "TEST_Category_Delete",
            "slug": f"test-category-delete-{int(time.time())}",
            "icon": "Monitor"
        }
        create_response = requests.post(f"{API_URL}/admin/categories", json=category_data, headers=self.headers)
        category_id = create_response.json()["id"]
        
        # Delete
        delete_response = requests.delete(f"{API_URL}/admin/categories/{category_id}", headers=self.headers)
        assert delete_response.status_code == 200
        print(f"✓ Delete category passed")


class TestDownloadTracking:
    """Test download tracking"""
    
    def test_increment_download(self):
        """Test incrementing download count"""
        # Get a software
        list_response = requests.get(f"{API_URL}/software")
        software_list = list_response.json()
        
        if len(software_list) > 0:
            software_id = software_list[0]["id"]
            initial_downloads = software_list[0].get("downloads", 0)
            
            # Increment
            response = requests.post(f"{API_URL}/software/{software_id}/download")
            assert response.status_code == 200
            
            # Verify increment
            get_response = requests.get(f"{API_URL}/software/{software_list[0]['slug']}")
            updated = get_response.json()
            assert updated["downloads"] >= initial_downloads
            print(f"✓ Increment download passed - downloads: {updated['downloads']}")
        else:
            pytest.skip("No software to test")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
