"""
Serializers for fixed expenses.
"""
from rest_framework import serializers
from decimal import Decimal

from .models import FixedExpense


class FixedExpenseSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    frequency_display = serializers.CharField(source='get_frequency_display', read_only=True)
    annual_amount = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    monthly_amount = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    
    class Meta:
        model = FixedExpense
        fields = [
            'id', 'name', 'category', 'category_display',
            'amount', 'currency',
            'frequency', 'frequency_display',
            'due_day', 'start_date', 'end_date',
            'is_active', 'auto_pay',
            'provider', 'account_number', 'notes',
            'annual_amount', 'monthly_amount',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'annual_amount', 'monthly_amount']


class FixedExpenseCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = FixedExpense
        fields = [
            'name', 'category', 'amount', 'currency',
            'frequency', 'due_day', 'start_date', 'end_date',
            'is_active', 'auto_pay', 'provider', 'account_number', 'notes',
        ]

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError('El monto debe ser mayor a 0.')
        return value

    def validate_due_day(self, value):
        if value is not None and (value < 1 or value > 31):
            raise serializers.ValidationError('El día debe estar entre 1 y 31.')
        return value
