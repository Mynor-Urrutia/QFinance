"""
Views for notifications.
"""
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions import TenantPermission
from apps.notifications.models import Notification

from .serializers import NotificationSerializer, PushSubscriptionSerializer
from .telegram import (
    format_balance_message,
    format_debts_message,
    format_goals_message,
    send_telegram_message,
)


class NotificationListView(APIView):
    """List user notifications."""
    permission_classes = [IsAuthenticated, TenantPermission]

    def get(self, request):
        notifications = Notification.objects.filter(
            user=request.user,
            tenant=request.user.tenant,
        )[:50]
        
        serializer = NotificationSerializer(notifications, many=True)
        return Response(serializer.data)


class NotificationMarkReadView(APIView):
    """Mark a notification as read."""
    permission_classes = [IsAuthenticated, TenantPermission]

    def post(self, request, pk):
        try:
            notification = Notification.objects.get(
                pk=pk,
                user=request.user,
                tenant=request.user.tenant,
            )
            notification.is_read = True
            notification.save()
            return Response({'detail': 'Notificación marcada como leída.'})
        except Notification.DoesNotExist:
            return Response(
                {'detail': 'Notificación no encontrada.'},
                status=status.HTTP_404_NOT_FOUND
            )


class NotificationUnreadCountView(APIView):
    """Get count of unread notifications."""
    permission_classes = [IsAuthenticated, TenantPermission]

    def get(self, request):
        count = Notification.objects.filter(
            user=request.user,
            tenant=request.user.tenant,
            is_read=False,
        ).count()
        return Response({'unread_count': count})


class PushSubscriptionView(APIView):
    """Manage push subscription."""
    permission_classes = [IsAuthenticated, TenantPermission]

    def post(self, request):
        serializer = PushSubscriptionSerializer(data=request.data)
        if serializer.is_valid():
            request.user.push_subscription = serializer.validated_data
            request.user.save()
            return Response({'detail': 'Suscripción activada.'})
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request):
        request.user.push_subscription = None
        request.user.save()
        return Response({'detail': 'Suscripción cancelada.'})


class TelegramWebhookView(APIView):
    """
    Telegram bot webhook handler.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        import os
        
        # Verify Telegram token
        bot_token = os.getenv('TELEGRAM_BOT_TOKEN')
        telegram_secret = request.headers.get('X-Telegram-Bot-Api-Secret-Token')
        
        if not bot_token:
            return Response({'ok': False, 'error': 'Bot not configured'}, status=500)
        
        # Get update
        update = request.data
        if 'message' not in update:
            return Response({'ok': True})
        
        message = update['message']
        chat_id = str(message['chat']['id'])
        text = message.get('text', '').strip()
        
        # Handle /start command
        if text == '/start':
            send_telegram_message(
                chat_id,
                "👋 ¡Bienvenido a FinanzasApp Bot!\n\n"
                "Comandos disponibles:\n"
                "/balance - Ver tu balance\n"
                "/debts - Ver tus deudas\n"
                "/goals - Ver tus metas\n"
                "/help - Ayuda"
            )
            return Response({'ok': True})
        
        # Handle /help command
        if text == '/help':
            send_telegram_message(
                chat_id,
                "📚 <b>Ayuda</b>\n\n"
                "Comandos:\n"
                "/start - Iniciar\n"
                "/balance - Resumen mensual\n"
                "/debts - Deudas activas\n"
                "/goals - Metas de ahorro\n"
                "/help - Esta ayuda"
            )
            return Response({'ok': True})
        
        # Try to find user by telegram_chat_id
        from apps.users.models import User
        try:
            user = User.objects.get(telegram_chat_id=chat_id)
        except User.DoesNotExist:
            send_telegram_message(
                chat_id,
                "❓ No encontré tu cuenta.\n"
                "Vinculá tu Telegram desde la app."
            )
            return Response({'ok': True})
        
        # Handle commands
        if text == '/balance':
            msg = format_balance_message(user)
            send_telegram_message(chat_id, msg)
        elif text == '/debts':
            msg = format_debts_message(user)
            send_telegram_message(chat_id, msg)
        elif text == '/goals':
            msg = format_goals_message(user)
            send_telegram_message(chat_id, msg)
        else:
            send_telegram_message(
                chat_id,
                "🤔 No entendí. Usá /help para ver los comandos."
            )
        
        return Response({'ok': True})


class VapidKeyView(APIView):
    """Return the VAPID public key for push notification subscriptions."""
    permission_classes = [IsAuthenticated, TenantPermission]

    def get(self, request):
        from django.conf import settings
        public_key = getattr(settings, 'VAPID_PUBLIC_KEY', '')
        if not public_key:
            return Response(
                {'error': 'Push notifications not configured'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        return Response({'vapid_public_key': public_key})


class TelegramGenerateLinkView(APIView):
    """Generate a link to start chatting with the bot."""
    permission_classes = [IsAuthenticated, TenantPermission]

    def get(self, request):
        import os
        
        bot_username = os.getenv('TELEGRAM_BOT_USERNAME')
        if not bot_username:
            return Response(
                {'error': 'Telegram bot not configured'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )
        
        link = f"https://t.me/{bot_username}?start=auth_{request.user.id}_{request.user.tenant_id}"
        
        return Response({
            'link': link,
            'bot_username': bot_username,
        })
