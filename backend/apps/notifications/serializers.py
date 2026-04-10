"""
Serializers for notifications.
"""
from rest_framework import serializers

from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = [
            'id', 'type', 'title', 'message', 'is_read',
            'sent_push', 'sent_telegram', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class PushSubscriptionSerializer(serializers.Serializer):
    """Serializer for push subscription data."""
    endpoint = serializers.URLField()
    keys = serializers.DictField()


class NotificationPreferencesSerializer(serializers.Serializer):
    """Serializer for notification preferences."""
    push_enabled = serializers.BooleanField(default=True)
    telegram_enabled = serializers.BooleanField(default=False)
    debt_reminders = serializers.BooleanField(default=True)
    goal_progress = serializers.BooleanField(default=True)
    budget_alerts = serializers.BooleanField(default=True)
