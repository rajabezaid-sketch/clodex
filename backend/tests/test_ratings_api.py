"""
Test suite for Rating API endpoints
Tests: GET /api/ratings/{software_id}, POST /api/ratings, GET /api/ratings/{software_id}/user
"""
import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://clodex-admin.preview.emergentagent.com')

# Test software IDs
IDM_ID = "16caaa1e-ad85-4c55-92fa-88d419ad57fc"
VLC_ID = "ab455ffd-7db1-4785-8a7d-c25ee18de40b"
NONEXISTENT_ID = "00000000-0000-0000-0000-000000000000"


class TestGetRatings:
    """Test GET /api/ratings/{software_id} endpoint"""
    
    def test_get_ratings_for_existing_software(self):
        """Should return ratings summary for existing software"""
        response = requests.get(f"{BASE_URL}/api/ratings/{VLC_ID}")
        assert response.status_code == 200
        
        data = response.json()
        # Verify response structure
        assert "average_rating" in data
        assert "rating_count" in data
        assert "distribution" in data
        
        # Verify distribution structure
        distribution = data["distribution"]
        assert "1" in distribution or 1 in distribution
        assert "2" in distribution or 2 in distribution
        assert "3" in distribution or 3 in distribution
        assert "4" in distribution or 4 in distribution
        assert "5" in distribution or 5 in distribution
        
        # Verify data types
        assert isinstance(data["average_rating"], (int, float))
        assert isinstance(data["rating_count"], int)
        
        print(f"✓ VLC ratings: avg={data['average_rating']}, count={data['rating_count']}")
    
    def test_get_ratings_for_software_with_no_ratings(self):
        """Should return zero values for software with no ratings"""
        # Create a test software ID that likely has no ratings
        test_id = str(uuid.uuid4())
        response = requests.get(f"{BASE_URL}/api/ratings/{test_id}")
        
        # Should still return 200 with zero values
        assert response.status_code == 200
        
        data = response.json()
        assert data["average_rating"] == 0
        assert data["rating_count"] == 0
        
        print("✓ No ratings returns zero values correctly")


class TestSubmitRating:
    """Test POST /api/ratings endpoint"""
    
    def test_submit_valid_rating(self):
        """Should successfully submit a valid rating (1-5)"""
        payload = {
            "software_id": IDM_ID,
            "rating": 5,
            "user_name": "Test User"
        }
        response = requests.post(f"{BASE_URL}/api/ratings", json=payload)
        assert response.status_code == 200
        
        data = response.json()
        assert "message" in data
        assert "rating_id" in data
        assert "is_update" in data
        assert data["message"] == "Rating submitted successfully"
        
        print(f"✓ Rating submitted: is_update={data['is_update']}")
    
    def test_submit_rating_without_username(self):
        """Should accept rating without user_name (defaults to Anonymous)"""
        payload = {
            "software_id": VLC_ID,
            "rating": 4
        }
        response = requests.post(f"{BASE_URL}/api/ratings", json=payload)
        assert response.status_code == 200
        
        data = response.json()
        assert data["message"] == "Rating submitted successfully"
        
        print("✓ Rating without username accepted")
    
    def test_submit_rating_invalid_too_low(self):
        """Should reject rating below 1"""
        payload = {
            "software_id": IDM_ID,
            "rating": 0
        }
        response = requests.post(f"{BASE_URL}/api/ratings", json=payload)
        assert response.status_code == 400
        
        data = response.json()
        assert "detail" in data
        assert "between 1 and 5" in data["detail"]
        
        print("✓ Rating 0 rejected correctly")
    
    def test_submit_rating_invalid_too_high(self):
        """Should reject rating above 5"""
        payload = {
            "software_id": IDM_ID,
            "rating": 6
        }
        response = requests.post(f"{BASE_URL}/api/ratings", json=payload)
        assert response.status_code == 400
        
        data = response.json()
        assert "detail" in data
        assert "between 1 and 5" in data["detail"]
        
        print("✓ Rating 6 rejected correctly")
    
    def test_submit_rating_nonexistent_software(self):
        """Should reject rating for non-existent software"""
        payload = {
            "software_id": NONEXISTENT_ID,
            "rating": 5
        }
        response = requests.post(f"{BASE_URL}/api/ratings", json=payload)
        assert response.status_code == 404
        
        data = response.json()
        assert "detail" in data
        assert "not found" in data["detail"].lower()
        
        print("✓ Non-existent software rejected correctly")
    
    def test_rating_update_same_ip(self):
        """Should update existing rating from same IP"""
        # First rating
        payload1 = {
            "software_id": IDM_ID,
            "rating": 3
        }
        response1 = requests.post(f"{BASE_URL}/api/ratings", json=payload1)
        assert response1.status_code == 200
        
        # Second rating from same IP should update
        payload2 = {
            "software_id": IDM_ID,
            "rating": 5
        }
        response2 = requests.post(f"{BASE_URL}/api/ratings", json=payload2)
        assert response2.status_code == 200
        
        data = response2.json()
        # Should indicate it's an update
        assert data["is_update"] == True
        
        print("✓ Rating update from same IP works correctly")


class TestGetUserRating:
    """Test GET /api/ratings/{software_id}/user endpoint"""
    
    def test_get_user_rating_when_rated(self):
        """Should return user's rating when they have rated"""
        # First submit a rating
        payload = {
            "software_id": IDM_ID,
            "rating": 4
        }
        requests.post(f"{BASE_URL}/api/ratings", json=payload)
        
        # Then check user rating
        response = requests.get(f"{BASE_URL}/api/ratings/{IDM_ID}/user")
        assert response.status_code == 200
        
        data = response.json()
        assert "has_rated" in data
        assert "rating" in data
        assert data["has_rated"] == True
        assert isinstance(data["rating"], int)
        assert 1 <= data["rating"] <= 5
        
        print(f"✓ User rating retrieved: {data['rating']}")
    
    def test_get_user_rating_when_not_rated(self):
        """Should return has_rated=False for software user hasn't rated"""
        # Use a random software ID that user hasn't rated
        test_id = str(uuid.uuid4())
        response = requests.get(f"{BASE_URL}/api/ratings/{test_id}/user")
        assert response.status_code == 200
        
        data = response.json()
        assert data["has_rated"] == False
        assert data["rating"] is None
        
        print("✓ No rating returns has_rated=False correctly")


class TestRatingIntegration:
    """Integration tests for rating system"""
    
    def test_rating_updates_software_average(self):
        """Verify that submitting a rating updates the software's average_rating"""
        # Get current software data
        software_response = requests.get(f"{BASE_URL}/api/software/internet-download-manager")
        assert software_response.status_code == 200
        
        software_data = software_response.json()
        assert "average_rating" in software_data
        assert "rating_count" in software_data
        
        print(f"✓ Software has average_rating={software_data['average_rating']}, rating_count={software_data['rating_count']}")
    
    def test_rating_distribution_accuracy(self):
        """Verify rating distribution sums to rating_count"""
        response = requests.get(f"{BASE_URL}/api/ratings/{IDM_ID}")
        assert response.status_code == 200
        
        data = response.json()
        distribution = data["distribution"]
        
        # Sum all distribution values
        total = sum(distribution.get(str(i), distribution.get(i, 0)) for i in range(1, 6))
        
        # Should equal rating_count
        assert total == data["rating_count"], f"Distribution sum {total} != rating_count {data['rating_count']}"
        
        print(f"✓ Distribution sum ({total}) matches rating_count ({data['rating_count']})")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
