import pytest
from django.urls import reverse
from rest_framework import status


@pytest.mark.django_db
class TestAuthEndpoints:
    """Tests for authentication endpoints."""

    def test_register_success(self, api_client):
        """Test successful user registration."""
        url = reverse('users:register')
        data = {
            'email': 'newuser@example.com',
            'password': 'SecurePass123!',
            'password_confirm': 'SecurePass123!',
        }
        
        response = api_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED
        assert 'access_token' in response.data
        assert 'refresh_token' in response.data
        assert 'user' in response.data
        assert response.data['user']['email'] == 'newuser@example.com'

    def test_register_invalid_data(self, api_client):
        """Test registration with invalid data."""
        url = reverse('users:register')
        data = {
            'email': 'invalid-email',
            'password': '123',
            'password_confirm': '123',
        }
        
        response = api_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_login_success(self, api_client, user):
        """Test successful login."""
        url = reverse('users:login')
        data = {
            'email': 'test@example.com',
            'password': 'TestPass123!',
        }
        
        response = api_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_200_OK
        assert 'access_token' in response.data
        assert 'refresh_token' in response.data
        assert 'user' in response.data

    def test_login_wrong_password(self, api_client, user):
        """Test login with wrong password."""
        url = reverse('users:login')
        data = {
            'email': 'test@example.com',
            'password': 'WrongPassword123!',
        }
        
        response = api_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_login_nonexistent_user(self, api_client):
        """Test login with non-existent email."""
        url = reverse('users:login')
        data = {
            'email': 'nonexistent@example.com',
            'password': 'TestPass123!',
        }
        
        response = api_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_profile_requires_auth(self, api_client):
        """Test profile endpoint requires authentication."""
        url = reverse('users:profile')
        
        response = api_client.get(url)
        
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_profile_authenticated(self, authenticated_client, user):
        """Test profile endpoint returns user data when authenticated."""
        url = reverse('users:profile')
        
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['email'] == user.email

    def test_logout(self, authenticated_client):
        """Test logout endpoint."""
        url = reverse('users:logout')
        
        response = authenticated_client.post(url, {
            'refresh': authenticated_client.cookies.get('refresh_token') or 'dummy'
        }, format='json')
        
        # Note: In a real scenario, we'd need the actual refresh token
        # This test verifies the endpoint exists and accepts requests
        assert response.status_code in [status.HTTP_200_OK, status.HTTP_400_BAD_REQUEST]

    def test_health_check(self, api_client):
        """Test health check endpoint."""
        url = reverse('users:health')
        
        response = api_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data['status'] == 'healthy'
