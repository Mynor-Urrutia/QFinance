"""
Fixed Expense models for tracking recurring payments.
"""
from django.db import models

from apps.core.models import BaseModel


class FixedExpense(BaseModel):
    """A fixed recurring expense like utilities, rent, subscriptions, etc."""
    
    CATEGORY_CHOICES = [
        ('electricity', 'Electricidad'),
        ('water', 'Agua'),
        ('gas', 'Gas'),
        ('internet', 'Internet'),
        ('phone', 'Teléfono'),
        ('mobile', 'Celular'),
        ('rent', 'Alquiler'),
        ('insurance', 'Seguro'),
        ('subscription', 'Suscripción'),
        ('membership', 'Membresía'),
        ('maintenance', 'Mantenimiento'),
        ('property_tax', 'Impuesto Predial'),
        ('condo_fee', 'Cuota Condominio'),
        ('childcare', 'Cuidado de Niños'),
        ('tuition', 'Matrícula Escolar'),
        ('pension', 'Pensión'),
        ('other', 'Otro'),
    ]
    
    FREQUENCY_CHOICES = [
        ('weekly', 'Semanal'),
        ('biweekly', 'Quincenal'),
        ('monthly', 'Mensual'),
        ('quarterly', 'Trimestral'),
        ('semiannual', 'Semestral'),
        ('yearly', 'Anual'),
    ]
    
    name = models.CharField(max_length=255)
    category = models.CharField(
        max_length=20, 
        choices=CATEGORY_CHOICES,
        default='other',
        db_index=True,
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(
        max_length=3, 
        choices=[('GTQ', 'Quetzal'), ('USD', 'Dólar'), ('MXN', 'Peso Mexicano')],
        default='GTQ',
    )
    frequency = models.CharField(
        max_length=20, 
        choices=FREQUENCY_CHOICES,
        default='monthly',
    )
    due_day = models.PositiveIntegerField(
        null=True, blank=True,
        help_text='Día del mes de vencimiento (1-31)'
    )
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    is_active = models.BooleanField(default=True, db_index=True)
    auto_pay = models.BooleanField(
        default=False,
        help_text='Si se descuenta automáticamente'
    )
    provider = models.CharField(max_length=255, blank=True)
    account_number = models.CharField(max_length=100, blank=True)
    notes = models.TextField(blank=True)
    user = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='fixed_expenses',
    )
    
    class Meta:
        db_table = 'fixed_expenses'
        verbose_name = 'Fixed Expense'
        verbose_name_plural = 'Fixed Expenses'
        ordering = ['category', 'name']

    def __str__(self):
        return f"{self.name}: {self.amount} ({self.get_frequency_display()})"
    
    @property
    def annual_amount(self):
        """Calculate annual cost of this expense."""
        from decimal import Decimal
        multipliers = {
            'weekly': Decimal('52'),
            'biweekly': Decimal('26'),
            'monthly': Decimal('12'),
            'quarterly': Decimal('4'),
            'semiannual': Decimal('2'),
            'yearly': Decimal('1'),
        }
        return self.amount * multipliers.get(self.frequency, Decimal('12'))
    
    @property
    def monthly_amount(self):
        """Get the monthly equivalent amount."""
        from decimal import Decimal
        if self.frequency == 'monthly':
            return self.amount
        elif self.frequency == 'weekly':
            return self.amount * Decimal('52') / Decimal('12')
        elif self.frequency == 'biweekly':
            return self.amount * Decimal('26') / Decimal('12')
        elif self.frequency == 'quarterly':
            return self.amount / Decimal('3')
        elif self.frequency == 'semiannual':
            return self.amount / Decimal('6')
        elif self.frequency == 'yearly':
            return self.amount / Decimal('12')
        return self.amount
