"""
Views for transactions.
"""
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db import transaction
from django.db.models import Sum, Count
from django.db.models.functions import TruncMonth

from apps.core.permissions import TenantPermission
from apps.accounts.models import Account

from .models import Category, Transaction
from .serializers import CategorySerializer, TransactionSerializer, TransactionSummarySerializer, TransactionCreateSerializer


class CategoryViewSet(viewsets.ModelViewSet):
    """ViewSet for categories."""
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticated, TenantPermission]

    def get_queryset(self):
        return Category.objects.filter(tenant=self.request.user.tenant)

    def perform_create(self, serializer):
        serializer.save(tenant=self.request.user.tenant)


class TransactionViewSet(viewsets.ModelViewSet):
    """ViewSet for transactions."""
    serializer_class = TransactionSerializer
    permission_classes = [IsAuthenticated, TenantPermission]

    def get_serializer_class(self):
        """Use different serializers for create/update."""
        if self.action in ['create', 'update', 'partial_update']:
            return TransactionCreateSerializer
        return TransactionSerializer

    def get_queryset(self):
        queryset = Transaction.objects.filter(
            tenant=self.request.user.tenant,
            user=self.request.user,
        )
        
        # Filter by date range
        date_from = self.request.query_params.get('date_from')
        date_to = self.request.query_params.get('date_to')
        if date_from:
            queryset = queryset.filter(date__gte=date_from)
        if date_to:
            queryset = queryset.filter(date__lte=date_to)
        
        # Filter by type
        trans_type = self.request.query_params.get('type')
        if trans_type:
            queryset = queryset.filter(type=trans_type)
        
        # Filter by category
        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category_id=category)
        
        return queryset

    @transaction.atomic
    def perform_create(self, serializer):
        """Create transaction and update account balance."""
        instance = serializer.save(
            tenant=self.request.user.tenant,
            user=self.request.user,
        )

        if instance.account:
            if instance.type == 'expense':
                instance.account.balance -= instance.amount
            elif instance.type == 'income':
                instance.account.balance += instance.amount
            instance.account.save(update_fields=['balance', 'updated_at'])

    @transaction.atomic
    def perform_update(self, serializer):
        """Update transaction reverting old balance and applying new one."""
        old = serializer.instance
        old_account_id = old.account_id
        old_type = old.type
        old_amount = old.amount

        instance = serializer.save()

        # Revert old account balance
        if old_account_id:
            old_account = Account.objects.select_for_update().get(pk=old_account_id)
            if old_type == 'expense':
                old_account.balance += old_amount
            elif old_type == 'income':
                old_account.balance -= old_amount
            old_account.save(update_fields=['balance', 'updated_at'])

        # Apply new account balance (re-fetch in case it's the same account)
        if instance.account_id:
            new_account = Account.objects.select_for_update().get(pk=instance.account_id)
            if instance.type == 'expense':
                new_account.balance -= instance.amount
            elif instance.type == 'income':
                new_account.balance += instance.amount
            new_account.save(update_fields=['balance', 'updated_at'])

    @transaction.atomic
    def perform_destroy(self, instance):
        """Delete transaction reverting its balance effect."""
        if instance.account_id:
            account = Account.objects.select_for_update().get(pk=instance.account_id)
            if instance.type == 'expense':
                account.balance += instance.amount
            elif instance.type == 'income':
                account.balance -= instance.amount
            account.save(update_fields=['balance', 'updated_at'])
        instance.delete()

    @action(detail=False, methods=['get'])
    def summary(self, request):
        """Get transaction summary for the current month."""
        queryset = self.get_queryset()
        
        # This month by default
        from datetime import date
        today = date.today()
        queryset = queryset.filter(date__month=today.month, date__year=today.year)
        
        totals = queryset.values('type').annotate(
            total=Sum('amount'),
            count=Count('id')
        )
        
        by_category = queryset.values(
            'category__name', 'type'
        ).annotate(
            total=Sum('amount')
        ).order_by('-total')
        
        income = sum(t['total'] for t in totals if t['type'] == 'income')
        expense = sum(t['total'] for t in totals if t['type'] == 'expense')
        
        return Response({
            'total_income': income or 0,
            'total_expense': expense or 0,
            'balance': (income or 0) - (expense or 0),
            'by_category': list(by_category),
        })
