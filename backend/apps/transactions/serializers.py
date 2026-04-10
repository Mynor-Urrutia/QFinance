"""
Serializers for transactions.
"""
from rest_framework import serializers
from apps.accounts.models import Account

from .models import Category, Transaction


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'type', 'icon', 'color', 'is_system', 'created_at']
        read_only_fields = ['id', 'is_system', 'created_at']


class AccountSerializer(serializers.Serializer):
    """Serializer for account in transaction context."""
    id = serializers.IntegerField()
    name = serializers.CharField()
    type = serializers.CharField()
    currency = serializers.CharField()
    balance = serializers.DecimalField(max_digits=12, decimal_places=2)


class TransactionSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True, allow_null=True)
    currency_display = serializers.CharField(source='get_currency_display', read_only=True)
    account_name = serializers.CharField(source='account.name', read_only=True, allow_null=True)
    
    class Meta:
        model = Transaction
        fields = [
            'id', 'type', 'amount', 'currency', 'currency_display', 'category', 'category_name',
            'account', 'account_name', 'description', 'date', 'tags', 'created_at',
        ]
        read_only_fields = ['id', 'created_at', 'currency_display', 'account_name']


class TransactionCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating transactions with account validation."""
    account = serializers.PrimaryKeyRelatedField(
        queryset=Account.objects.all(),
        required=True,
        allow_null=False,
        error_messages={
            'required': 'Debes seleccionar una cuenta',
            'null': 'Debes seleccionar una cuenta',
            'does_not_exist': 'La cuenta seleccionada no existe',
        }
    )
    
    class Meta:
        model = Transaction
        fields = [
            'type', 'amount', 'currency', 'category', 'account', 'description', 'date', 'tags',
        ]
    
    def validate(self, data):
        """Validate account has sufficient balance for expenses."""
        if data.get('type') == 'expense' and data.get('account'):
            account = data['account']
            amount = data['amount']
            if account.balance < amount:
                raise serializers.ValidationError({
                    'account': f'Saldo insuficiente. Saldo actual: Q{account.balance}, monto requerido: Q{amount}'
                })
        return data


class TransactionSummarySerializer(serializers.Serializer):
    """Summary of transactions for a period."""
    total_income = serializers.DecimalField(max_digits=12, decimal_places=2)
    total_expense = serializers.DecimalField(max_digits=12, decimal_places=2)
    balance = serializers.DecimalField(max_digits=12, decimal_places=2)
    by_category = serializers.ListField()
