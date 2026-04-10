"""
Asset models - for tracking investments, properties, etc.
"""
from django.db import models
from decimal import Decimal

from apps.core.models import BaseModel


class Asset(BaseModel):
    """An asset or investment (property, vehicle, investments, etc.)."""
    
    TYPE_CHOICES = [
        ('property', 'Propiedad'),
        ('vehicle', 'Vehículo'),
        ('investment', 'Inversión Financiera'),
        ('crypto', 'Criptomoneda'),
        ('gold', 'Oro/Metales Precioso'),
        ('jewelry', 'Joyas'),
        ('collectible', 'Coleccionables'),
        ('other', 'Otro'),
    ]
    
    CURRENCY_CHOICES = [
        ('GTQ', 'Quetzal (Q)'),
        ('USD', 'Dólar ($)'),
        ('MXN', 'Peso Mexicano (MXN)'),
    ]
    
    name = models.CharField(max_length=100)
    asset_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='investment')
    description = models.TextField(blank=True)
    
    # Value tracking
    purchase_value = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    current_value = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    currency = models.CharField(max_length=3, choices=CURRENCY_CHOICES, default='GTQ')
    
    # Details
    purchase_date = models.DateField(null=True, blank=True)
    location = models.CharField(max_length=255, blank=True, help_text='Ubicación o dirección')
    documentation = models.CharField(max_length=255, blank=True, help_text='Número de documento, título, etc.')
    
    # Tracking
    depreciation_rate = models.DecimalField(
        max_digits=5, decimal_places=2, default=Decimal('0.00'),
        help_text='Tasa de depreciación anual (%)'
    )
    appreciation_rate = models.DecimalField(
        max_digits=5, decimal_places=2, default=Decimal('0.00'),
        help_text='Tasa de apreciación anual (%)'
    )
    
    is_active = models.BooleanField(default=True)
    include_in_total = models.BooleanField(default=True, help_text='Incluir en el total de patrimonio')
    
    class Meta:
        db_table = 'assets'
        verbose_name = 'Asset'
        verbose_name_plural = 'Assets'
        ordering = ['-current_value']

    def __str__(self):
        return f"{self.name} ({self.get_asset_type_display()})"
    
    @property
    def value_change(self):
        """Calculate absolute value change."""
        return self.current_value - self.purchase_value
    
    @property
    def value_change_percentage(self):
        """Calculate percentage change."""
        if self.purchase_value == 0:
            return 0
        return round((self.value_change / self.purchase_value) * 100, 2)


class AssetValuation(BaseModel):
    """Historical valuations of an asset."""
    
    asset = models.ForeignKey(
        Asset,
        on_delete=models.CASCADE,
        related_name='valuations',
    )
    value = models.DecimalField(max_digits=12, decimal_places=2)
    valuation_date = models.DateField()
    notes = models.TextField(blank=True)
    
    class Meta:
        db_table = 'asset_valuations'
        verbose_name = 'Asset Valuation'
        verbose_name_plural = 'Asset Valuations'
        ordering = ['-valuation_date']

    def __str__(self):
        return f"{self.asset.name}: {self.value} ({self.valuation_date})"
