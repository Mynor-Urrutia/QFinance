"""
Web Push notification service.
"""
import json
from typing import Optional

from pywebpush import webpush, WebPushException

from django.conf import settings


def send_web_push(
    subscription_info: dict,
    title: str,
    body: str,
    icon: str = "/icon-192x192.png",
    badge: str = "/icon-192x192.png",
    tag: str = "notification",
    data: Optional[dict] = None,
) -> bool:
    """
    Send a web push notification.
    
    Args:
        subscription_info: The push subscription info from the client
        title: Notification title
        body: Notification body
        icon: URL to notification icon
        badge: URL to notification badge
        tag: Notification tag for grouping
        data: Optional data to include in notification
    
    Returns:
        True if notification was sent successfully, False otherwise
    """
    if not settings.DEBUG and not settings.VAPID_PUBLIC_KEY:
        return False
    
    try:
        payload = {
            "notification": {
                "title": title,
                "body": body,
                "icon": icon,
                "badge": badge,
                "tag": tag,
                "data": data or {},
            }
        }
        
        webpush(
            subscription_info=subscription_info,
            data=json.dumps(payload),
            vapid_private_key=settings.VAPID_PRIVATE_KEY,
            vapid_claims={
                "sub": f"mailto:{settings.DEFAULT_FROM_EMAIL}",
            },
        )
        return True
    except WebPushException as e:
        print(f"Web push error: {e}")
        return False


def send_notification_to_user(user, title: str, body: str, notification_type: str, data: Optional[dict] = None) -> bool:
    """
    Send a notification to a user via their preferred channel(s).
    
    Args:
        user: The User model instance
        title: Notification title
        body: Notification body
        notification_type: Type of notification (debt_reminder, goal_progress, etc.)
        data: Optional additional data
    
    Returns:
        True if at least one notification was sent, False otherwise
    """
    from apps.notifications.models import Notification
    
    # Create notification in database
    notification = Notification.objects.create(
        tenant=user.tenant,
        user=user,
        type=notification_type,
        title=title,
        message=body,
    )
    
    sent = False
    
    # Send Web Push if subscribed
    if user.push_subscription:
        sent = send_web_push(
            subscription_info=user.push_subscription,
            title=title,
            body=body,
            data=data or {},
        )
        if sent:
            notification.sent_push = True
            notification.save()
    
    # Send Telegram if linked
    if user.telegram_chat_id:
        from apps.notifications.services import send_telegram_message
        telegram_sent = send_telegram_message(user.telegram_chat_id, f"🔔 {title}\n\n{body}")
        if telegram_sent:
            notification.sent_telegram = True
            notification.save()
    
    return sent or notification.sent_push or notification.sent_telegram
