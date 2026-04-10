"""
Serializers for debts.
"""
from rest_framework import serializers
from decimal import Decimal

from .models import Debt, DebtPayment


class DebtPaymentSerializer(serializers.ModelSerializer):
    payment_type_display = serializers.CharField(source='get_payment_type_display', read_only=True)
    
    class Meta:
        model = DebtPayment
        fields = [
            'id', 'amount', 'principal_amount', 'interest_amount',
            'payment_type', 'payment_type_display', 'is_minimum_payment',
            'payment_date', 'notes', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class DebtSerializer(serializers.ModelSerializer):
    payments = DebtPaymentSerializer(many=True, read_only=True)
    debt_type_display = serializers.CharField(source='get_debt_type_display', read_only=True)
    progress_percentage = serializers.ReadOnlyField()
    total_interest_paid = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    total_principal_paid = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    linked_account_id = serializers.PrimaryKeyRelatedField(source='linked_account', read_only=True)
    calculated_total = serializers.SerializerMethodField()
    available_credit = serializers.SerializerMethodField()

    class Meta:
        model = Debt
        fields = [
            'id', 'creditor_name', 'debt_type', 'debt_type_display',
            'original_amount', 'remaining_amount', 'interest_rate',
            'minimum_payment', 'monthly_payment',
            'due_day', 'start_date', 'end_date',
            'status', 'notes', 'progress_percentage',
            'total_interest_paid', 'total_principal_paid',
            'linked_account', 'linked_account_id',
            'calculated_total', 'available_credit',
            'payments', 'created_at', 'updated_at',
        ]
        read_only_fields = [
            'id', 'created_at', 'updated_at',
            'total_interest_paid', 'total_principal_paid', 'progress_percentage',
            'calculated_total', 'available_credit',
        ]

    def get_calculated_total(self, obj):
        """Amount consumed on credit card = credit_limit - available balance."""
        if obj.debt_type == 'credit_card' and obj.linked_account:
            consumed = obj.original_amount - obj.linked_account.balance
            return float(max(consumed, Decimal('0')))
        return None

    def get_available_credit(self, obj):
        """Available credit remaining on the card."""
        if obj.debt_type == 'credit_card' and obj.linked_account:
            return float(max(obj.linked_account.balance, Decimal('0')))
        return None

class DebtPaymentCreateSerializer(serializers.ModelSerializer):
    principal_amount = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)
    interest_amount = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)
    is_minimum_payment = serializers.BooleanField(required=False, default=False)
    
    class Meta:
        model = DebtPayment
        fields = [
            'amount', 'principal_amount', 'interest_amount',
            'payment_type', 'is_minimum_payment', 'payment_date', 'notes',
        ]

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError('El monto debe ser mayor a 0.')
        return value

    def validate(self, attrs):
        amount = attrs.get('amount', Decimal('0'))
        principal = attrs.get('principal_amount', Decimal('0'))
        interest = attrs.get('interest_amount', Decimal('0'))
        
        # If principal and interest not provided, calculate them
        if principal == 0 and interest == 0:
            # Default: all goes to principal
            attrs['principal_amount'] = amount
            attrs['interest_amount'] = Decimal('0')
        elif principal + interest != amount:
            # Adjust principal to match total
            attrs['principal_amount'] = amount - interest
        
        # Set payment type based on the payment
        if attrs.get('is_minimum_payment'):
            attrs['payment_type'] = 'minimum'
        elif attrs.get('principal_amount', 0) + attrs.get('interest_amount', 0) == amount:
            attrs['payment_type'] = 'full'
        else:
            attrs['payment_type'] = 'partial'
            
        return attrs

    def create(self, validated_data):
        payment = super().create(validated_data)
        
        # Update debt remaining amount
        debt = payment.debt
        debt.remaining_amount -= payment.principal_amount
        if debt.remaining_amount <= 0:
            debt.remaining_amount = 0
            debt.status = 'paid'
        debt.save()
        
        return payment
