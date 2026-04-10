"""
URL patterns for notifications app.
"""
from django.urls import path

from .views import (
    NotificationListView,
    NotificationMarkReadView,
    NotificationUnreadCountView,
    PushSubscriptionView,
    TelegramWebhookView,
    TelegramGenerateLinkView,
    VapidKeyView,
)

app_name = 'notifications'

urlpatterns = [
    path('', NotificationListView.as_view(), name='list'),
    path('<int:pk>/read/', NotificationMarkReadView.as_view(), name='mark_read'),
    path('unread-count/', NotificationUnreadCountView.as_view(), name='unread_count'),
    path('push/', PushSubscriptionView.as_view(), name='push_subscription'),
    path('vapid-key/', VapidKeyView.as_view(), name='vapid_key'),
    path('telegram/webhook/', TelegramWebhookView.as_view(), name='telegram_webhook'),
    path('telegram/link/', TelegramGenerateLinkView.as_view(), name='telegram_link'),
]
