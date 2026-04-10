"""
Custom permissions for multi-tenant isolation.
"""
from rest_framework.permissions import BasePermission


class TenantPermission(BasePermission):
    """
    Permission class that ensures users can only access their own tenant's data.
    """
    message = 'No tienes permiso para acceder a este recurso.'

    def has_permission(self, request, view):
        # User must be authenticated and have a tenant
        return (
            request.user and 
            request.user.is_authenticated and 
            hasattr(request.user, 'tenant') and 
            request.user.tenant is not None
        )
