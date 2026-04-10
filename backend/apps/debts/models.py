"""
Debt models - will be implemented in Phase 3.
"""
from decimal import Decimal

from django.db import models
from django.db.models import Q

from apps.core.models import BaseModel


class Debt(BaseModel):
    """A debt or loan to track."""
    
    STATUS_CHOICES = [
        ('active', 'Activa'),
        ('paid', 'Pagada'),
        ('overdue', 'Vencida'),
    ]
    
    DEBT_TYPE_CHOICES = [
        ('credit_card', 'Tarjeta de Crédito'),
        ('personal_loan', 'Préstamo Personal'),
        ('mortgage', 'Hipoteca'),
        ('auto_loan', 'Préstamo Automotriz'),
        ('student_loan', 'Préstamo Estudiantil'),
        ('other', 'Otro'),
    ]
    
    creditor_name = models.CharField(max_length=255)
    debt_type = models.CharField(
        max_length=20, 
        choices=DEBT_TYPE_CHOICES, 
        default='personal_loan',
        help_text='Tipo de deuda'
    )
    original_amount = models.DecimalField(max_digits=12, decimal_places=2)
    remaining_amount = models.DecimalField(max_digits=12, decimal_places=2)
    interest_rate = models.DecimalField(
        max_digits=5, decimal_places=2, 
        default=Decimal('0.00'),
        help_text='Tasa de interés anual (%)'
    )
    minimum_payment = models.DecimalField(
        max_digits=12, decimal_places=2,
        null=True, blank=True,
        help_text='Pago mínimo mensual'
    )
    monthly_payment = models.DecimalField(
        max_digits=12, decimal_places=2,
        null=True, blank=True,
        help_text='Pago mensual pactado'
    )
    due_day = models.PositiveIntegerField(
        help_text='Día del mes de vencimiento (1-31)'
    )
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active', db_index=True)
    notes = models.TextField(blank=True)
    linked_account = models.ForeignKey(
        'accounts.Account',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='linked_debts',
        help_text='Cuenta de tarjeta de crédito asociada'
    )
    user = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='debts',
    )
    
    class Meta:
        db_table = 'debts'
        verbose_name = 'Debt'
        verbose_name_plural = 'Debts'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.creditor_name}: {self.remaining_amount} de {self.original_amount}"

    @property
    def progress_percentage(self):
        if self.original_amount == 0:
            return 100
        paid = self.original_amount - self.remaining_amount
        return round((paid / self.original_amount) * 100, 2)
    
    @property
    def total_interest_paid(self):
        """Calculate total interest paid from all payments."""
        from django.db.models import Sum
        result = self.payments.aggregate(total=Sum('interest_amount'))
        return result['total'] or Decimal('0.00')
    
    @property
    def total_principal_paid(self):
        """Calculate total principal paid from all payments."""
        from django.db.models import Sum
        result = self.payments.aggregate(total=Sum('principal_amount'))
        return result['total'] or Decimal('0.00')


class DebtPayment(BaseModel):
    """A payment towards a debt."""
    
    PAYMENT_TYPE_CHOICES = [
        ('minimum', 'Pago Mínimo'),
        ('partial', 'Pago Parcial'),
        ('full', 'Pago Completo'),
    ]
    
    debt = models.ForeignKey(
        Debt,
        on_delete=models.CASCADE,
        related_name='payments',
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    principal_amount = models.DecimalField(
        max_digits=12, decimal_places=2,
        default=Decimal('0.00'),
        help_text='Cantidad aplicada a capital'
    )
    interest_amount = models.DecimalField(
        max_digits=12, decimal_places=2,
        default=Decimal('0.00'),
        help_text='Cantidad aplicada a intereses'
    )
    payment_type = models.CharField(
        max_length=20, 
        choices=PAYMENT_TYPE_CHOICES,
        default='partial',
        help_text='Tipo de pago realizado'
    )
    is_minimum_payment = models.BooleanField(
        default=False,
        help_text='Si fue un pago mínimo'
    )
    payment_date = models.DateField()
    notes = models.TextField(blank=True)
    user = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='debt_payments',
    )
    
    class Meta:
        db_table = 'debt_payments'
        verbose_name = 'Debt Payment'
        verbose_name_plural = 'Debt Payments'
        ordering = ['-payment_date']
        constraints = [
            models.CheckConstraint(
                check=Q(amount__gt=0),
                name='debt_payment_amount_positive',
            ),
            models.CheckConstraint(
                check=Q(principal_amount__gte=0),
                name='debt_payment_principal_non_negative',
            ),
            models.CheckConstraint(
                check=Q(interest_amount__gte=0),
                name='debt_payment_interest_non_negative',
            ),
        ]

    def __str__(self):
        return f"Pago de {self.amount} - {self.debt.creditor_name}"
