"""
Views for accounts.
"""
from decimal import Decimal

from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.db import transaction as db_transaction
from django.db.models import Sum, Q
from django.db.models.functions import Coalesce

from apps.core.permissions import TenantPermission

from .models import Account, AccountTransaction
from .serializers import AccountSerializer, AccountListSerializer, AccountCreateSerializer, AccountTransactionSerializer


class AccountViewSet(viewsets.ModelViewSet):
    """ViewSet for accounts."""
    serializer_class = AccountSerializer
    permission_classes = [IsAuthenticated, TenantPermission]

    def get_queryset(self):
        queryset = Account.objects.filter(
            tenant=self.request.user.tenant,
        )
        
        # Filter by type
        account_type = self.request.query_params.get('type')
        if account_type:
            queryset = queryset.filter(type=account_type)
        
        # Filter only active
        active_only = self.request.query_params.get('active')
        if active_only == 'true':
            queryset = queryset.filter(is_active=True)
        
        # Include in total only
        include_in_total = self.request.query_params.get('include_in_total')
        if include_in_total == 'true':
            queryset = queryset.filter(include_in_total=True)
        
        if self.action == 'retrieve':
            queryset = queryset.prefetch_related('transactions')
        return queryset.select_related('tenant').order_by('name')

    def get_serializer_class(self):
        if self.action == 'create':
            return AccountCreateSerializer
        if self.action == 'list':
            return AccountListSerializer
        return AccountSerializer

    def perform_destroy(self, instance):
        """When deleting a credit card account, also delete its linked Debt."""
        if instance.type == 'credit_card':
            from apps.debts.models import Debt
            Debt.objects.filter(
                linked_account=instance,
                tenant=instance.tenant,
            ).delete()
        instance.delete()

    def perform_create(self, serializer):
        account = serializer.save(tenant=self.request.user.tenant)

        if account.type == 'credit_card':
            # For CC: balance = credit_limit (represents available credit)
            account.balance = account.credit_limit
            account.initial_balance = account.credit_limit
            account.save(update_fields=['balance', 'initial_balance', 'updated_at'])

            from apps.debts.models import Debt
            Debt.objects.get_or_create(
                tenant=self.request.user.tenant,
                user=self.request.user,
                linked_account=account,
                defaults={
                    'creditor_name': account.name,
                    'debt_type': 'credit_card',
                    'original_amount': account.credit_limit,
                    'remaining_amount': account.credit_limit,
                    'due_day': 1,
                    'status': 'active',
                }
            )

    @action(detail=False, methods=['get'])
    def summary(self, request):
        """Get summary of all accounts separated by available and credit."""
        from decimal import Decimal
        
        # Get all active accounts
        all_active = self.get_queryset().filter(is_active=True)
        
        # Available money (not credit cards)
        available_queryset = all_active.filter(include_in_total=True).exclude(type='credit_card')
        
        # Credit cards
        credit_queryset = all_active.filter(type='credit_card')
        
        # Available money totals
        available_totals = available_queryset.aggregate(
            total=Coalesce(Sum('balance'), Decimal('0')),
            checking=Coalesce(Sum('balance', filter=Q(type='checking')), Decimal('0')),
            savings=Coalesce(Sum('balance', filter=Q(type='savings')), Decimal('0')),
            cash=Coalesce(Sum('balance', filter=Q(type='cash')), Decimal('0')),
            investment=Coalesce(Sum('balance', filter=Q(type='investment')), Decimal('0')),
        )
        
        # Credit card totals
        credit_totals = credit_queryset.aggregate(
            total=Coalesce(Sum('balance'), Decimal('0')),
            credit_card=Coalesce(Sum('balance', filter=Q(type='credit_card')), Decimal('0')),
        )
        
        return Response({
            'available': {
                'total': float(available_totals['total']),
                'checking': float(available_totals['checking']),
                'savings': float(available_totals['savings']),
                'cash': float(available_totals['cash']),
                'investment': float(available_totals['investment']),
            },
            'credit': {
                'total': float(credit_totals['total']),
                'credit_card': float(credit_totals['credit_card']),
            },
            'account_count': all_active.count(),
            'available_count': available_queryset.count(),
            'credit_count': credit_queryset.count(),
        })

    @action(detail=True, methods=['get', 'post'])
    def transactions(self, request, pk=None):
        """Get or create transactions for a specific account."""
        account = self.get_object()
        
        if request.method == 'GET':
            # Get transactions for this account
            transactions = AccountTransaction.objects.filter(account=account)
            serializer = AccountTransactionSerializer(transactions, many=True)
            return Response(serializer.data)
        
        elif request.method == 'POST':
            # Create a new transaction for this account
            data = request.data.copy()
            # Remove account from data since we're setting it manually
            data.pop('account', None)
            
            serializer = AccountTransactionSerializer(data=data, context={'request': request})
            is_valid = serializer.is_valid()
            if not is_valid:
                return Response(serializer.errors, status=400)
            
            # Save with tenant from the account
            transaction = serializer.save(account=account)
            
            # Update account balance
            if transaction.transaction_type in ['deposit', 'transfer_in']:
                account.balance += transaction.amount
            elif transaction.transaction_type in ['withdrawal', 'transfer_out']:
                account.balance -= transaction.amount
            account.save()
            
            return Response(AccountTransactionSerializer(transaction).data, status=201)

    @action(detail=True, methods=['post'])
    def transfer(self, request, pk=None):
        """Transfer funds from this account to another in a single atomic operation."""
        source = self.get_object()

        target_id = request.data.get('target_account')
        raw_amount = request.data.get('amount')
        description = request.data.get('description', '')
        date = request.data.get('date')

        if not target_id or not raw_amount or not date:
            return Response(
                {'detail': 'target_account, amount y date son requeridos.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            amount = Decimal(str(raw_amount))
            if amount <= 0:
                raise ValueError
        except (ValueError, Exception):
            return Response({'detail': 'El monto debe ser mayor a cero.'}, status=status.HTTP_400_BAD_REQUEST)

        if amount > source.balance:
            return Response(
                {'detail': f'Saldo insuficiente. Disponible: {source.balance}, requerido: {amount}.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            target = Account.objects.get(pk=target_id, tenant=request.user.tenant)
        except Account.DoesNotExist:
            return Response({'detail': 'Cuenta destino no encontrada.'}, status=status.HTTP_404_NOT_FOUND)

        if source.pk == target.pk:
            return Response({'detail': 'Las cuentas origen y destino deben ser distintas.'}, status=status.HTTP_400_BAD_REQUEST)

        with db_transaction.atomic():
            # Lock both accounts to prevent race conditions
            source = Account.objects.select_for_update().get(pk=source.pk)
            target = Account.objects.select_for_update().get(pk=target.pk)

            target_name = target.name
            source_name = source.name

            out_tx = AccountTransaction.objects.create(
                account=source,
                tenant=source.tenant,
                transaction_type='transfer_out',
                amount=amount,
                description=description or f'Transferencia a {target_name}',
                date=date,
            )
            AccountTransaction.objects.create(
                account=target,
                tenant=target.tenant,
                transaction_type='transfer_in',
                amount=amount,
                description=f'Recibido de {source_name}',
                date=date,
            )

            source.balance -= amount
            source.save(update_fields=['balance', 'updated_at'])

            target.balance += amount
            target.save(update_fields=['balance', 'updated_at'])

        return Response(AccountTransactionSerializer(out_tx).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def pay_card(self, request, pk=None):
        """
        Pay the consumed balance of a credit card.

        payment_method='account': debit source_account_id, credit CC, record DebtPayment.
        payment_method='bank_agency': credit CC only, store bank_receipt in notes, record DebtPayment.
        """
        from apps.debts.models import Debt, DebtPayment

        account = self.get_object()

        if account.type != 'credit_card':
            return Response(
                {'detail': 'Esta cuenta no es una tarjeta de crédito.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        raw_amount = request.data.get('amount')
        payment_date = request.data.get('payment_date')
        payment_method = request.data.get('payment_method', 'bank_agency')  # 'account' | 'bank_agency'
        source_account_id = request.data.get('source_account_id')
        bank_receipt = request.data.get('bank_receipt', '').strip()
        notes = request.data.get('notes', '').strip()

        if not raw_amount or not payment_date:
            return Response(
                {'detail': 'amount y payment_date son requeridos.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if payment_method == 'account' and not source_account_id:
            return Response(
                {'detail': 'Debes seleccionar la cuenta de origen para el pago.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            amount = Decimal(str(raw_amount))
            if amount <= 0:
                raise ValueError
        except (ValueError, Exception):
            return Response({'detail': 'El monto debe ser mayor a cero.'}, status=status.HTTP_400_BAD_REQUEST)

        with db_transaction.atomic():
            account = Account.objects.select_for_update().get(pk=account.pk)

            consumed = max(account.credit_limit - account.balance, Decimal('0'))
            if consumed == 0:
                return Response(
                    {'detail': 'No hay saldo consumido para pagar.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if amount > consumed:
                return Response(
                    {'detail': f'El monto ingresado ({amount}) supera el saldo consumido ({consumed}). No podés pagar más de lo que debés.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            payment_amount = amount

            # --- Payment from account ---
            if payment_method == 'account':
                try:
                    source = Account.objects.select_for_update().get(
                        pk=source_account_id,
                        tenant=request.user.tenant,
                    )
                except Account.DoesNotExist:
                    return Response(
                        {'detail': 'Cuenta de origen no encontrada.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

                if source.pk == account.pk:
                    return Response(
                        {'detail': 'La cuenta origen no puede ser la misma tarjeta.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

                if source.balance < payment_amount:
                    return Response(
                        {'detail': f'Saldo insuficiente en la cuenta de origen. Disponible: {source.balance}.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

                tx_description = notes or f'Pago tarjeta {account.name} desde {source.name}'
                receipt_note = notes or f'Débito por pago a tarjeta {account.name} ({account.institution or ""})'

                # Debit source account
                source.balance -= payment_amount
                source.save(update_fields=['balance', 'updated_at'])
                tx_debit = AccountTransaction.objects.create(
                    account=source,
                    tenant=request.user.tenant,
                    transaction_type='withdrawal',
                    amount=payment_amount,
                    description=receipt_note,
                    date=payment_date,
                )

                # Credit CC
                account.balance += payment_amount
                account.save(update_fields=['balance', 'updated_at'])
                tx_credit = AccountTransaction.objects.create(
                    account=account,
                    tenant=request.user.tenant,
                    transaction_type='deposit',
                    amount=payment_amount,
                    description=tx_description,
                    date=payment_date,
                )

                # Link both transactions so deleting one reverses both
                tx_debit.linked_transaction = tx_credit
                tx_debit.save(update_fields=['linked_transaction'])
                tx_credit.linked_transaction = tx_debit
                tx_credit.save(update_fields=['linked_transaction'])

            # --- Payment from bank agency ---
            else:
                receipt_info = f' · Boleta: {bank_receipt}' if bank_receipt else ''
                tx_description = notes or f'Pago en agencia{receipt_info}'

                account.balance += payment_amount
                account.save(update_fields=['balance', 'updated_at'])
                AccountTransaction.objects.create(
                    account=account,
                    tenant=request.user.tenant,
                    transaction_type='deposit',
                    amount=payment_amount,
                    description=tx_description,
                    date=payment_date,
                )

            # Record DebtPayment on the linked Debt (if exists)
            linked_debt = Debt.objects.filter(
                linked_account=account,
                tenant=request.user.tenant,
            ).first()
            if linked_debt:
                debt_notes = notes
                if payment_method == 'bank_agency' and bank_receipt:
                    debt_notes = f'Boleta: {bank_receipt}' + (f' · {notes}' if notes else '')
                DebtPayment.objects.create(
                    debt=linked_debt,
                    tenant=request.user.tenant,
                    user=request.user,
                    amount=payment_amount,
                    principal_amount=payment_amount,
                    interest_amount=Decimal('0'),
                    payment_type='partial' if payment_amount < consumed else 'full',
                    is_minimum_payment=False,
                    payment_date=payment_date,
                    notes=debt_notes,
                )

        account.refresh_from_db()
        return Response(AccountSerializer(account).data, status=status.HTTP_201_CREATED)


class AccountTransactionViewSet(viewsets.ModelViewSet):
    """ViewSet for account transactions."""
    serializer_class = AccountTransactionSerializer
    permission_classes = [IsAuthenticated, TenantPermission]

    def get_queryset(self):
        return AccountTransaction.objects.filter(
            account__tenant=self.request.user.tenant,
        ).select_related('account')

    def perform_create(self, serializer):
        transaction = serializer.save()
        # Update account balance
        account = transaction.account
        if transaction.transaction_type in ['deposit', 'transfer_in']:
            account.balance += transaction.amount
        elif transaction.transaction_type in ['withdrawal', 'transfer_out']:
            account.balance -= transaction.amount
        # 'adjustment' doesn't change balance
        account.save()

    def perform_destroy(self, instance):
        """
        Revert the account balance before deleting the transaction.
        If the transaction has a linked counterpart (e.g. card payment debit+credit),
        revert and delete both atomically.
        """
        with db_transaction.atomic():
            linked = instance.linked_transaction

            # Revert this transaction
            account = Account.objects.select_for_update().get(pk=instance.account.pk)
            if instance.transaction_type in ['deposit', 'transfer_in']:
                account.balance -= instance.amount
            elif instance.transaction_type in ['withdrawal', 'transfer_out']:
                account.balance += instance.amount
            account.save(update_fields=['balance', 'updated_at'])

            # Revert and delete the linked transaction too
            if linked:
                linked_account = Account.objects.select_for_update().get(pk=linked.account.pk)
                if linked.transaction_type in ['deposit', 'transfer_in']:
                    linked_account.balance -= linked.amount
                elif linked.transaction_type in ['withdrawal', 'transfer_out']:
                    linked_account.balance += linked.amount
                linked_account.save(update_fields=['balance', 'updated_at'])
                linked.linked_transaction = None
                linked.save(update_fields=['linked_transaction'])
                linked.delete()

            instance.delete()
