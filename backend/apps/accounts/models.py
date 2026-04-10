"""
Account models - for tracking bank accounts, cash, etc.
"""
from django.db import models
from decimal import Decimal

from apps.core.models import BaseModel


class Account(BaseModel):
    """A financial account (bank, cash, etc.)."""
    
    TYPE_CHOICES = [
        ('checking', 'Cuenta Corriente'),
        ('savings', 'Cuenta de Ahorro'),
        ('cash', 'Efectivo'),
        ('credit_card', 'Tarjeta de Crédito'),
        ('investment', 'Inversión'),
        ('other', 'Otro'),
    ]
    
    CURRENCY_CHOICES = [
        ('GTQ', 'Quetzal (Q)'),
        ('USD', 'Dólar ($)'),
        ('MXN', 'Peso Mexicano (MXN)'),
    ]
    
    name = models.CharField(max_length=100)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='checking')
    currency = models.CharField(max_length=3, choices=CURRENCY_CHOICES, default='GTQ')
    balance = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    initial_balance = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    credit_limit = models.DecimalField(
        max_digits=12, decimal_places=2,
        default=Decimal('0.00'),
        help_text='Límite de crédito (solo aplica a tarjetas de crédito)',
    )
    color = models.CharField(max_length=7, default='#3B82F6')
    icon = models.CharField(max_length=50, default='wallet')
    institution = models.CharField(max_length=100, blank=True, help_text='Nombre del banco o institución')
    is_active = models.BooleanField(default=True)
    include_in_total = models.BooleanField(default=True, help_text='Incluir en el total de patrimonio')
    
    class Meta:
        db_table = 'accounts'
        verbose_name = 'Account'
        verbose_name_plural = 'Accounts'
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.get_type_display()})"
    
    @property
    def current_balance(self):
        """Calculate current balance including all transactions."""
        return self.balance


class AccountTransaction(BaseModel):
    """Transactions between accounts or adjustments."""
    
    TRANSACTION_TYPE_CHOICES = [
        ('deposit', 'Depósito'),
        ('withdrawal', 'Retiro'),
        ('transfer_in', 'Transferencia Recibida'),
        ('transfer_out', 'Transferencia Enviada'),
        ('adjustment', 'Ajuste'),
    ]
    
    account = models.ForeignKey(
        Account,
        on_delete=models.CASCADE,
        related_name='transactions',
    )
    transaction_type = models.CharField(max_length=20, choices=TRANSACTION_TYPE_CHOICES)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    description = models.CharField(max_length=255, blank=True)
    date = models.DateField(db_index=True)
    linked_transaction = models.OneToOneField(
        'self',
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='reverse_transaction',
        help_text='Transacción vinculada (ej: débito-crédito de un pago de tarjeta)',
    )
    
    class Meta:
        db_table = 'account_transactions'
        verbose_name = 'Account Transaction'
        verbose_name_plural = 'Account Transactions'
        ordering = ['-date', '-created_at']

    def save(self, *args, **kwargs):
        # Auto-set tenant from account if not set
        if not self.tenant_id and self.account_id:
            self.tenant = self.account.tenant
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.get_transaction_type_display()}: {self.amount} - {self.account.name}"
