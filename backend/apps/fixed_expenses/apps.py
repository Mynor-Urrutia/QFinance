"""
Fixed Expenses app configuration.
"""
from django.apps import AppConfig


class FixedExpensesConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.fixed_expenses'
    verbose_name = 'Fixed Expenses'
