import os
import django
from django.conf import settings

# Configure Django settings
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

# Setup Django
django.setup()

import pytest
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.users.models import User, Tenant


@pytest.fixture
def api_client():
    """Return an unauthenticated API client."""
    return APIClient()


@pytest.fixture
def tenant():
    """Create a test tenant."""
    return Tenant.objects.create(
        name='Test Tenant',
        slug='test_tenant',
    )


@pytest.fixture
def user(tenant):
    """Create a test user."""
    return User.objects.create_user(
        email='test@example.com',
        username='test@example.com',
        password='TestPass123!',
        tenant=tenant,
        role='admin',
    )


@pytest.fixture
def authenticated_client(api_client, user):
    """Return an authenticated API client."""
    refresh = RefreshToken.for_user(user)
    api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')
    return api_client


@pytest.fixture
def auth_headers(user):
    """Return authentication headers."""
    refresh = RefreshToken.for_user(user)
    return {'HTTP_AUTHORIZATION': f'Bearer {refresh.access_token}'}
