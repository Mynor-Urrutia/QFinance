"""
Serializers for goals.
"""
from rest_framework import serializers

from .models import Goal, GoalContribution


class GoalContributionSerializer(serializers.ModelSerializer):
    class Meta:
        model = GoalContribution
        fields = ['id', 'amount', 'contribution_date', 'notes', 'created_at']
        read_only_fields = ['id', 'created_at']


class GoalSerializer(serializers.ModelSerializer):
    contributions = GoalContributionSerializer(many=True, read_only=True)
    progress_percentage = serializers.ReadOnlyField()
    remaining_amount = serializers.ReadOnlyField()
    days_remaining = serializers.SerializerMethodField()
    
    class Meta:
        model = Goal
        fields = [
            'id', 'name', 'target_amount', 'current_amount', 'remaining_amount',
            'deadline', 'category', 'status', 'notes', 'progress_percentage',
            'days_remaining', 'contributions', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_days_remaining(self, obj):
        if not obj.deadline:
            return None
        from datetime import date
        delta = obj.deadline - date.today()
        return max(0, delta.days)


class GoalContributionCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = GoalContribution
        fields = ['amount', 'contribution_date', 'notes']

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError('El monto debe ser mayor a 0.')
        return value

    def create(self, validated_data):
        contribution = super().create(validated_data)
        
        # Update goal current amount
        goal = contribution.goal
        goal.current_amount += contribution.amount
        if goal.current_amount >= goal.target_amount:
            goal.current_amount = goal.target_amount
            goal.status = 'completed'
        goal.save()
        
        return contribution
