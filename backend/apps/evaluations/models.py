"""
Purchase evaluation models - will be implemented in Phase 5.
"""
from django.db import models

from apps.core.models import BaseModel


class PurchaseEvaluation(BaseModel):
    """Evaluation of whether a purchase is viable or not."""
    
    RECOMMENDATION_CHOICES = [
        ('yes', 'Sí - Compralo'),
        ('maybe', 'Quizás - Pensalo más'),
        ('no', 'No - No lo compres'),
    ]
    
    URGENCY_CHOICES = [
        ('low', 'Baja'),
        ('medium', 'Media'),
        ('high', 'Alta'),
    ]
    
    item_name = models.CharField(max_length=255)
    price = models.DecimalField(max_digits=12, decimal_places=2)
    is_necessary = models.BooleanField(default=False)
    is_planned = models.BooleanField(default=False, help_text='Ya estaba en tus planes')
    urgency = models.CharField(max_length=10, choices=URGENCY_CHOICES, default='medium')
    recommendation = models.CharField(max_length=10, choices=RECOMMENDATION_CHOICES, db_index=True)
    impact_analysis = models.TextField()
    suggestion = models.TextField(blank=True)
    user = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='purchase_evaluations',
    )
    
    class Meta:
        db_table = 'purchase_evaluations'
        verbose_name = 'Purchase Evaluation'
        verbose_name_plural = 'Purchase Evaluations'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.item_name}: {self.get_recommendation_display()}"
