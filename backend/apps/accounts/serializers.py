"""
Serializers for accounts.
"""
from rest_framework import serializers

from .models import Account, AccountTransaction


class AccountTransactionSerializer(serializers.ModelSerializer):
    transaction_type_display = serializers.CharField(source='get_transaction_type_display', read_only=True)
    
    class Meta:
        model = AccountTransaction
        fields = [
            'id', 'account', 'transaction_type', 'transaction_type_display',
            'amount', 'description', 'date', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']
    
    account = serializers.PrimaryKeyRelatedField(
        queryset=Account.objects.all(),
        required=False,
        allow_null=True,
    )


class AccountListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for account lists — no nested transactions."""
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    currency_display = serializers.CharField(source='get_currency_display', read_only=True)

    class Meta:
        model = Account
        fields = [
            'id', 'name', 'type', 'type_display', 'currency', 'currency_display',
            'balance', 'initial_balance', 'credit_limit', 'color', 'icon', 'institution',
            'is_active', 'include_in_total', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class AccountSerializer(serializers.ModelSerializer):
    """Full serializer with nested transactions — used for detail view."""
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    currency_display = serializers.CharField(source='get_currency_display', read_only=True)
    transactions = AccountTransactionSerializer(many=True, read_only=True)

    class Meta:
        model = Account
        fields = [
            'id', 'name', 'type', 'type_display', 'currency', 'currency_display',
            'balance', 'initial_balance', 'credit_limit', 'color', 'icon', 'institution',
            'is_active', 'include_in_total', 'transactions', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class AccountCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Account
        fields = [
            'name', 'type', 'currency', 'balance', 'initial_balance', 'credit_limit',
            'color', 'icon', 'institution', 'is_active', 'include_in_total',
        ]


class AccountSummarySerializer(serializers.Serializer):
    """Summary of all accounts."""
    total_balance = serializers.DecimalField(max_digits=14, decimal_places=2)
    total_checking = serializers.DecimalField(max_digits=14, decimal_places=2)
    total_savings = serializers.DecimalField(max_digits=14, decimal_places=2)
    total_cash = serializers.DecimalField(max_digits=14, decimal_places=2)
    total_investment = serializers.DecimalField(max_digits=14, decimal_places=2)
    total_other = serializers.DecimalField(max_digits=14, decimal_places=2)
    account_count = serializers.IntegerField()
