from django.db import models

from apps.core.models import BaseModel


class Category(BaseModel):
    """Category for transactions (income/expense)."""
    
    TYPE_CHOICES = [
        ('income', 'Ingreso'),
        ('expense', 'Gasto'),
    ]
    
    name = models.CharField(max_length=100)
    type = models.CharField(max_length=10, choices=TYPE_CHOICES)
    icon = models.CharField(max_length=50, blank=True)
    color = models.CharField(max_length=7, default='#6B7280')  # Hex color
    is_system = models.BooleanField(default=False)  # System categories can't be deleted
    
    class Meta:
        db_table = 'categories'
        verbose_name = 'Category'
        verbose_name_plural = 'Categories'
        unique_together = ['tenant', 'name', 'type']

    def __str__(self):
        return f"{self.name} ({self.get_type_display()})"


class Transaction(BaseModel):
    """Financial transaction (income or expense)."""
    
    TYPE_CHOICES = [
        ('income', 'Ingreso'),
        ('expense', 'Gasto'),
    ]
    
    CURRENCY_CHOICES = [
        ('GTQ', 'Quetzal (Q)'),
        ('USD', 'Dólar ($)'),
        ('MXN', 'Peso Mexicano (MXN)'),
    ]
    
    type = models.CharField(max_length=10, choices=TYPE_CHOICES, db_index=True)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=3, choices=CURRENCY_CHOICES, default='GTQ')
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name='transactions',
    )
    description = models.CharField(max_length=255, blank=True)
    date = models.DateField(db_index=True)
    user = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='transactions',
    )
    account = models.ForeignKey(
        'accounts.Account',
        on_delete=models.PROTECT,
        related_name='financial_transactions',
        help_text='Cuenta donde se registra la transacción',
        null=True,
        blank=True,
    )
    tags = models.JSONField(default=list, blank=True)
    
    class Meta:
        db_table = 'transactions'
        verbose_name = 'Transaction'
        verbose_name_plural = 'Transactions'
        ordering = ['-date', '-created_at']
        indexes = [
            models.Index(fields=['tenant', 'date']),
            models.Index(fields=['tenant', 'type']),
        ]

    def __str__(self):
        return f"{self.get_type_display()}: {self.amount} - {self.description or 'Sin descripción'}"
