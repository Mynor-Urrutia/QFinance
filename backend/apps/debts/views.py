"""
Views for debts.
"""
from decimal import Decimal

from django.db import transaction as db_transaction
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.core.permissions import TenantPermission

from .models import Debt, DebtPayment
from .serializers import DebtPaymentCreateSerializer, DebtPaymentSerializer, DebtSerializer


class DebtViewSet(viewsets.ModelViewSet):
    """ViewSet for debts."""
    serializer_class = DebtSerializer
    permission_classes = [IsAuthenticated, TenantPermission]

    def get_queryset(self):
        return Debt.objects.filter(
            tenant=self.request.user.tenant,
            user=self.request.user,
        ).prefetch_related('payments')

    def perform_create(self, serializer):
        serializer.save(
            tenant=self.request.user.tenant,
            user=self.request.user,
        )

    @action(detail=True, methods=['get', 'post'])
    def payments(self, request, pk=None):
        """List or register payments for a debt."""
        debt = self.get_object()

        if request.method == 'GET':
            serializer = DebtPaymentSerializer(debt.payments.all(), many=True)
            return Response(serializer.data)

        # Regular loan payment: reduce remaining_amount
        serializer = DebtPaymentCreateSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(
                debt=debt,
                tenant=request.user.tenant,
                user=request.user,
            )
            debt.refresh_from_db()
            return Response(DebtSerializer(debt).data)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class DebtPaymentViewSet(viewsets.ModelViewSet):
    """ViewSet for debt payments."""
    serializer_class = DebtPaymentSerializer
    permission_classes = [IsAuthenticated, TenantPermission]

    def get_queryset(self):
        return DebtPayment.objects.filter(
            tenant=self.request.user.tenant,
            user=self.request.user,
        ).select_related('debt')

    def perform_create(self, serializer):
        serializer.save(
            tenant=self.request.user.tenant,
            user=self.request.user,
        )
