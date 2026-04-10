"""
Goal models - will be implemented in Phase 4.
"""
from django.db import models

from apps.core.models import BaseModel


class Goal(BaseModel):
    """A savings goal to track."""
    
    STATUS_CHOICES = [
        ('active', 'Activa'),
        ('completed', 'Completada'),
        ('paused', 'Pausada'),
    ]
    
    CATEGORY_CHOICES = [
        ('emergency', 'Emergencia'),
        ('vacations', 'Vacaciones'),
        ('purchase', 'Compra Grande'),
        ('retirement', 'Jubilación'),
        ('investment', 'Inversión'),
        ('other', 'Otro'),
    ]
    
    name = models.CharField(max_length=255)
    target_amount = models.DecimalField(max_digits=12, decimal_places=2)
    current_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    deadline = models.DateField(null=True, blank=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='other')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active', db_index=True)
    notes = models.TextField(blank=True)
    user = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='goals',
    )
    
    class Meta:
        db_table = 'goals'
        verbose_name = 'Goal'
        verbose_name_plural = 'Goals'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name}: {self.current_amount}/{self.target_amount}"

    @property
    def progress_percentage(self):
        if self.target_amount == 0:
            return 100
        return round((self.current_amount / self.target_amount) * 100, 2)

    @property
    def remaining_amount(self):
        return max(0, self.target_amount - self.current_amount)


class GoalContribution(BaseModel):
    """A contribution to a savings goal."""
    
    goal = models.ForeignKey(
        Goal,
        on_delete=models.CASCADE,
        related_name='contributions',
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    contribution_date = models.DateField()
    notes = models.TextField(blank=True)
    user = models.ForeignKey(
        'users.User',
        on_delete=models.CASCADE,
        related_name='goal_contributions',
    )
    
    class Meta:
        db_table = 'goal_contributions'
        verbose_name = 'Goal Contribution'
        verbose_name_plural = 'Goal Contributions'
        ordering = ['-contribution_date']

    def __str__(self):
        return f"Contribución de {self.amount} a {self.goal.name}"
