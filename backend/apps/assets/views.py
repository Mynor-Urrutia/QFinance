"""
Views for assets.
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Sum, Count

from apps.core.permissions import TenantPermission

from .models import Asset, AssetValuation
from .serializers import AssetSerializer, AssetCreateSerializer, AssetValuationSerializer


class AssetViewSet(viewsets.ModelViewSet):
    """ViewSet for assets."""
    serializer_class = AssetSerializer
    permission_classes = [IsAuthenticated, TenantPermission]

    def get_queryset(self):
        queryset = Asset.objects.filter(
            tenant=self.request.user.tenant,
        )
        
        # Filter by type
        asset_type = self.request.query_params.get('type')
        if asset_type:
            queryset = queryset.filter(asset_type=asset_type)
        
        # Filter only active
        active_only = self.request.query_params.get('active')
        if active_only == 'true':
            queryset = queryset.filter(is_active=True)
        
        # Include in total only
        include_in_total = self.request.query_params.get('include_in_total')
        if include_in_total == 'true':
            queryset = queryset.filter(include_in_total=True)
        
        return queryset.order_by('-current_value')

    def get_serializer_class(self):
        if self.action == 'create':
            return AssetCreateSerializer
        return AssetSerializer

    def perform_create(self, serializer):
        serializer.save(
            tenant=self.request.user.tenant,
        )

    @action(detail=False, methods=['get'])
    def summary(self, request):
        """Get summary of all assets."""
        queryset = self.get_queryset().filter(is_active=True, include_in_total=True)
        
        totals = queryset.aggregate(
            total_value=Sum('current_value'),
            total_purchase=Sum('purchase_value'),
        )
        
        by_type = queryset.values('asset_type').annotate(
            count=Count('id'),
            total=Sum('current_value'),
        )
        
        by_type_dict = {
            item['asset_type']: {
                'count': item['count'],
                'total': float(item['total'] or 0),
            }
            for item in by_type
        }
        
        return Response({
            'total_value': totals['total_value'] or 0,
            'total_purchase_value': totals['total_purchase'] or 0,
            'total_gain_loss': (totals['total_value'] or 0) - (totals['total_purchase'] or 0),
            'asset_count': queryset.count(),
            'by_type': by_type_dict,
        })

    @action(detail=True, methods=['post'])
    def update_value(self, request, pk=None):
        """Update asset value with a new valuation."""
        asset = self.get_object()
        serializer = AssetValuationSerializer(data=request.data)
        
        if serializer.is_valid():
            serializer.save(asset=asset)
            # Update current value
            asset.current_value = serializer.validated_data['value']
            asset.save()
            return Response(AssetSerializer(asset).data)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AssetValuationViewSet(viewsets.ModelViewSet):
    """ViewSet for asset valuations."""
    serializer_class = AssetValuationSerializer
    permission_classes = [IsAuthenticated, TenantPermission]

    def get_queryset(self):
        return AssetValuation.objects.filter(
            asset__tenant=self.request.user.tenant,
        ).select_related('asset')

    def perform_create(self, serializer):
        valuation = serializer.save()
        # Update asset current value
        valuation.asset.current_value = valuation.value
        valuation.asset.save()
