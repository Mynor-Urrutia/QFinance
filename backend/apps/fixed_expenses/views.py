"""
Views for fixed expenses.
"""
from datetime import date as date_type

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db import transaction as db_transaction
from django.db.models import Sum
from decimal import Decimal

from apps.core.permissions import TenantPermission
from .models import FixedExpense
from .serializers import FixedExpenseSerializer, FixedExpenseCreateSerializer


class FixedExpenseViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing fixed recurring expenses.

    Provides CRUD operations for fixed expenses like utilities, rent, subscriptions, etc.
    """
    serializer_class = FixedExpenseSerializer
    permission_classes = [IsAuthenticated, TenantPermission]
    
    def get_queryset(self):
        return FixedExpense.objects.filter(user=self.request.user)
    
    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return FixedExpenseCreateSerializer
        return FixedExpenseSerializer
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user, tenant=self.request.user.tenant)
    
    @action(detail=False, methods=['get'])
    def summary(self, request):
        """Get summary of fixed expenses by category and total."""
        queryset = self.get_queryset().filter(is_active=True)
        
        total_monthly = sum(exp.monthly_amount for exp in queryset)
        total_annual = sum(exp.annual_amount for exp in queryset)
        
        by_category = {}
        for expense in queryset:
            cat = expense.category
            if cat not in by_category:
                by_category[cat] = {
                    'category': cat,
                    'category_display': expense.get_category_display(),
                    'count': 0,
                    'monthly_total': Decimal('0'),
                }
            by_category[cat]['count'] += 1
            by_category[cat]['monthly_total'] += expense.monthly_amount
        
        return Response({
            'total_active': queryset.count(),
            'total_monthly': total_monthly,
            'total_annual': total_annual,
            'by_category': list(by_category.values()),
        })
    
    @action(detail=True, methods=['post'])
    def pay(self, request, pk=None):
        """Register a payment for this fixed expense. Creates a Transaction and updates account balance."""
        from apps.transactions.models import Category, Transaction as TxModel
        from apps.accounts.models import Account

        expense = self.get_object()

        payment_date = request.data.get('date', str(date_type.today()))
        account_id = request.data.get('account')
        category_id = request.data.get('category')
        notes = request.data.get('notes', '')

        if not category_id:
            return Response(
                {'detail': 'La categoría es requerida.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            category = Category.objects.get(pk=category_id, tenant=request.user.tenant)
        except Category.DoesNotExist:
            return Response({'detail': 'Categoría no encontrada.'}, status=status.HTTP_400_BAD_REQUEST)

        with db_transaction.atomic():
            account = None
            if account_id:
                try:
                    account = Account.objects.select_for_update().get(
                        pk=account_id,
                        tenant=request.user.tenant,
                    )
                except Account.DoesNotExist:
                    return Response({'detail': 'Cuenta no encontrada.'}, status=status.HTTP_400_BAD_REQUEST)

            tx = TxModel.objects.create(
                tenant=request.user.tenant,
                user=request.user,
                type='expense',
                amount=expense.amount,
                currency=expense.currency,
                category=category,
                account=account,
                description=notes or expense.name,
                date=payment_date,
                tags=[],
            )

            if account:
                account.balance -= expense.amount
                account.save(update_fields=['balance', 'updated_at'])

        return Response(
            {'detail': 'Pago registrado correctamente.', 'transaction_id': tx.id},
            status=status.HTTP_201_CREATED,
        )

    @action(detail=False, methods=['get'])
    def by_category(self, request):
        """Get expenses grouped by category."""
        category = request.query_params.get('category')
        queryset = self.get_queryset().filter(is_active=True)
        
        if category:
            queryset = queryset.filter(category=category)
        
        by_cat = {}
        for expense in queryset:
            cat = expense.category
            if cat not in by_cat:
                by_cat[cat] = []
            by_cat[cat].append(FixedExpenseSerializer(expense).data)
        
        return Response(by_cat)
