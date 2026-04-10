"""
Notification models - will be implemented in Phase 6.
"""
from django.db import models

from apps.core.models import BaseModel


class Notification(BaseModel):
    """A notification to send to the user."""
    
    TYPE_CHOICES = [
        ('debt_reminder', 'Recordatorio de Deuda'),
        ('goal_progress', 'Progreso de Meta'),
        ('budget_alert', 'Alerta de Presupuesto'),
        ('system', 'Sistema'),
    ]
    
    user = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='notifications',
    )
    type = models.CharField(max_length=30, choices=TYPE_CHOICES, db_index=True)
    title = models.CharField(max_length=255)
    message = models.TextField()
    is_read = models.BooleanField(default=False, db_index=True)
    sent_push = models.BooleanField(default=False)
    sent_telegram = models.BooleanField(default=False)
    
    class Meta:
        db_table = 'notifications'
        verbose_name = 'Notification'
        verbose_name_plural = 'Notifications'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} - {self.user.email}"
