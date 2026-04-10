"""
Serializers for assets.
"""
from rest_framework import serializers

from .models import Asset, AssetValuation


class AssetValuationSerializer(serializers.ModelSerializer):
    class Meta:
        model = AssetValuation
        fields = ['id', 'value', 'valuation_date', 'notes', 'created_at']
        read_only_fields = ['id', 'created_at']


class AssetSerializer(serializers.ModelSerializer):
    asset_type_display = serializers.CharField(source='get_asset_type_display', read_only=True)
    currency_display = serializers.CharField(source='get_currency_display', read_only=True)
    value_change = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    value_change_percentage = serializers.DecimalField(max_digits=6, decimal_places=2, read_only=True)
    valuations = AssetValuationSerializer(many=True, read_only=True)
    
    class Meta:
        model = Asset
        fields = [
            'id', 'name', 'asset_type', 'asset_type_display', 'description',
            'purchase_value', 'current_value', 'currency', 'currency_display',
            'purchase_date', 'location', 'documentation',
            'depreciation_rate', 'appreciation_rate',
            'is_active', 'include_in_total',
            'value_change', 'value_change_percentage',
            'valuations', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'value_change', 'value_change_percentage']


class AssetCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Asset
        fields = [
            'name', 'asset_type', 'description',
            'purchase_value', 'current_value', 'currency',
            'purchase_date', 'location', 'documentation',
            'depreciation_rate', 'appreciation_rate',
            'is_active', 'include_in_total',
        ]


class AssetSummarySerializer(serializers.Serializer):
    """Summary of all assets."""
    total_value = serializers.DecimalField(max_digits=14, decimal_places=2)
    total_purchase_value = serializers.DecimalField(max_digits=14, decimal_places=2)
    total_gain_loss = serializers.DecimalField(max_digits=14, decimal_places=2)
    asset_count = serializers.IntegerField()
    by_type = serializers.DictField()
