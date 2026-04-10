import pytest
from apps.users.models import User, Tenant
from apps.users.serializers import RegisterSerializer, LoginSerializer


@pytest.mark.django_db
class TestRegisterSerializer:
    """Tests for RegisterSerializer."""

    def test_valid_registration(self):
        """Test successful user registration."""
        data = {
            'email': 'newuser@example.com',
            'password': 'SecurePass123!',
            'password_confirm': 'SecurePass123!',
        }
        serializer = RegisterSerializer(data=data)
        
        assert serializer.is_valid(), serializer.errors
        user = serializer.save()
        
        assert user.email == 'newuser@example.com'
        assert user.tenant is not None
        assert user.role == 'admin'

    def test_password_mismatch(self):
        """Test registration fails when passwords don't match."""
        data = {
            'email': 'newuser@example.com',
            'password': 'SecurePass123!',
            'password_confirm': 'DifferentPass123!',
        }
        serializer = RegisterSerializer(data=data)
        
        assert not serializer.is_valid()
        assert 'password_confirm' in serializer.errors

    def test_duplicate_email(self):
        """Test registration fails with existing email."""
        User.objects.create_user(
            email='existing@example.com',
            username='existing@example.com',
            password='TestPass123!',
        )
        
        data = {
            'email': 'existing@example.com',
            'password': 'SecurePass123!',
            'password_confirm': 'SecurePass123!',
        }
        serializer = RegisterSerializer(data=data)
        
        assert not serializer.is_valid()
        assert 'email' in serializer.errors

    def test_weak_password(self):
        """Test registration fails with weak password."""
        data = {
            'email': 'newuser@example.com',
            'password': '123',
            'password_confirm': '123',
        }
        serializer = RegisterSerializer(data=data)
        
        assert not serializer.is_valid()
        assert 'password' in serializer.errors
