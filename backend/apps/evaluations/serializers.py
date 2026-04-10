"""
Serializers for purchase evaluations.
"""
from rest_framework import serializers

from .models import PurchaseEvaluation


class PurchaseEvaluationSerializer(serializers.ModelSerializer):
    recommendation_display = serializers.CharField(
        source='get_recommendation_display', 
        read_only=True
    )
    urgency_display = serializers.CharField(
        source='get_urgency_display', 
        read_only=True
    )
    
    class Meta:
        model = PurchaseEvaluation
        fields = [
            'id', 'item_name', 'price', 'is_necessary', 'is_planned',
            'urgency', 'urgency_display', 'recommendation', 'recommendation_display',
            'impact_analysis', 'suggestion', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class PurchaseEvaluateRequestSerializer(serializers.Serializer):
    """Request serializer for evaluating a purchase."""
    item_name = serializers.CharField(max_length=255)
    price = serializers.DecimalField(max_digits=12, decimal_places=2)
    is_necessary = serializers.BooleanField(required=False, default=False)
    is_planned = serializers.BooleanField(required=False, default=False)
    urgency = serializers.ChoiceField(
        choices=['low', 'medium', 'high'],
        required=False,
        default='medium'
    )
