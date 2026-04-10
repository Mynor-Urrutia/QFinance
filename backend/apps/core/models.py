"""
Core models - BaseModel and TenantMixin for multi-tenant support.
"""
from django.db import models


class TenantMixin(models.Model):
    """
    Abstract mixin that adds tenant_id to any model.
    All domain models should inherit from this + BaseModel.
    """
    tenant = models.ForeignKey(
        'users.Tenant',
        on_delete=models.CASCADE,
        related_name='%(class)s_set',
        db_index=True,
    )

    class Meta:
        abstract = True


class BaseModel(TenantMixin, models.Model):
    """
    Base model with common fields.
    Inherits from TenantMixin for multi-tenant support.
    """
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
