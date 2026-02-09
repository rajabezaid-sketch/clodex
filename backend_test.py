#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime

class SoftZoneAPITester:
    def __init__(self, base_url="https://clodex-admin.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.admin_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def log(self, message):
        print(f"[{datetime.now().strftime('%H:%M:%S')}] {message}")

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None, use_admin=False):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        # Add auth token if available
        if use_admin and self.admin_token:
            test_headers['Authorization'] = f'Bearer {self.admin_token}'
        elif self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        self.log(f"🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                self.log(f"✅ {name} - Status: {response.status_code}")
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                self.log(f"❌ {name} - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    self.log(f"   Error: {error_detail}")
                except:
                    self.log(f"   Response: {response.text}")
                self.failed_tests.append({
                    "test": name,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "endpoint": endpoint
                })
                return False, {}

        except Exception as e:
            self.log(f"❌ {name} - Error: {str(e)}")
            self.failed_tests.append({
                "test": name,
                "error": str(e),
                "endpoint": endpoint
            })
            return False, {}

    def test_health_check(self):
        """Test API health check"""
        return self.run_test("Health Check", "GET", "health", 200)

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root Endpoint", "GET", "", 200)

    def test_admin_login(self):
        """Test admin login"""
        admin_data = {
            "email": "admin@clodex.net",
            "password": "admin123"
        }
        
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "admin/login",
            200,
            data=admin_data
        )
        
        if success and 'token' in response:
            self.admin_token = response['token']
            self.log(f"   Admin logged in successfully")
            return True
        return False

    def test_admin_stats(self):
        """Test admin stats"""
        return self.run_test("Admin Stats", "GET", "admin/stats", 200, use_admin=True)

    def test_get_software(self):
        """Test getting all software"""
        return self.run_test("Get Software", "GET", "software", 200)

    def test_get_categories(self):
        """Test getting categories"""
        return self.run_test("Get Categories", "GET", "categories", 200)

    def test_create_comment(self):
        """Test creating a comment"""
        comment_data = {
            "software_id": "test-software-id",
            "name": "Test User",
            "content": "This is a test comment"
        }
        
        return self.run_test(
            "Create Comment",
            "POST",
            "comments",
            200,
            data=comment_data
        )

    def test_get_comments(self):
        """Test getting comments for software"""
        return self.run_test("Get Comments", "GET", "comments/test-software-id", 200)

    def test_admin_comments(self):
        """Test getting all comments as admin"""
        return self.run_test("Admin Get All Comments", "GET", "admin/comments", 200, use_admin=True)

    def test_comment_moderation(self):
        """Test comment approve/reject functionality"""
        # First create a comment to moderate
        comment_data = {
            "software_id": "test-software-id",
            "name": "Moderation Test User",
            "content": "This comment needs moderation"
        }
        
        success, response = self.run_test(
            "Create Comment for Moderation",
            "POST",
            "comments",
            200,
            data=comment_data
        )
        
        if not success or 'id' not in response:
            return False
            
        comment_id = response['id']
        
        # Test approve comment
        approve_success, _ = self.run_test(
            "Approve Comment",
            "POST",
            f"admin/comments/{comment_id}/approve",
            200,
            use_admin=True
        )
        
        # Test reject comment (create another comment first)
        success2, response2 = self.run_test(
            "Create Second Comment for Rejection",
            "POST",
            "comments",
            200,
            data=comment_data
        )
        
        if success2 and 'id' in response2:
            comment_id2 = response2['id']
            reject_success, _ = self.run_test(
                "Reject Comment",
                "POST",
                f"admin/comments/{comment_id2}/reject",
                200,
                use_admin=True
            )
            return approve_success and reject_success
        
        return approve_success

    def test_unauthorized_admin_access(self):
        """Test accessing admin endpoint without token"""
        # Temporarily remove admin token
        temp_token = self.admin_token
        self.admin_token = None
        
        success, _ = self.run_test("Unauthorized Admin Access", "GET", "admin/stats", 401, use_admin=True)
        
        # Restore token
        self.admin_token = temp_token
        return success

def main():
    print("🚀 Starting SoftZone API Tests")
    print("=" * 50)
    
    tester = SoftZoneAPITester()
    
    # Basic API tests
    tester.test_health_check()
    tester.test_root_endpoint()
    
    # Public API tests
    tester.test_get_software()
    tester.test_get_categories()
    tester.test_create_comment()
    tester.test_get_comments()
    
    # Admin authentication tests
    if tester.test_admin_login():
        tester.test_admin_stats()
        tester.test_admin_comments()
        tester.test_comment_moderation()
        tester.test_unauthorized_admin_access()
    else:
        print("⚠️  Admin login failed, skipping admin tests")
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.failed_tests:
        print("\n❌ Failed Tests:")
        for test in tester.failed_tests:
            error_msg = test.get('error', f"Expected {test.get('expected')}, got {test.get('actual')}")
            print(f"   - {test['test']}: {error_msg}")
    
    success_rate = (tester.tests_passed / tester.tests_run) * 100 if tester.tests_run > 0 else 0
    print(f"📈 Success Rate: {success_rate:.1f}%")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())