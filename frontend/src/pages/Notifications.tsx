import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Bell, BellOff, ExternalLink, Check } from 'lucide-react';
import {
  useNotifications,
  useMarkAsRead,
  canSendPushNotifications,
  requestNotificationPermission,
  subscribeToPush,
  usePushSubscription,
  useTelegramLink,
  registerServiceWorker,
} from '@/hooks/useNotifications';
import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export function NotificationsPage() {
  const { data: notifications, isLoading } = useNotifications();
  const markAsRead = useMarkAsRead();
  const pushSubscription = usePushSubscription();
  const { data: telegramLink } = useTelegramLink();
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushSupported, setPushSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    // Check push support
    setPushSupported(canSendPushNotifications());
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
    
    // Register service worker
    registerServiceWorker();
  }, []);

  const handleEnablePush = async () => {
    const perm = await requestNotificationPermission();
    setPermission(perm);
    
    if (perm === 'granted') {
      const subscription = await subscribeToPush();
      if (subscription) {
        await pushSubscription.mutateAsync({
          action: 'subscribe',
          subscription: subscription.toJSON(),
        });
        setPushEnabled(true);
      }
    }
  };

  const handleDisablePush = async () => {
    await pushSubscription.mutateAsync({ action: 'unsubscribe' });
    setPushEnabled(false);
  };

  const handleTelegramLink = () => {
    if (telegramLink?.link) {
      window.open(telegramLink.link, '_blank');
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'debt_reminder':
        return '💳';
      case 'goal_progress':
        return '🎯';
      case 'budget_alert':
        return '⚠️';
      default:
        return '🔔';
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Notificaciones</h1>
        <p className="text-muted-foreground">Configurá cómo querés recibir alertas</p>
      </div>

      {/* Push Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {pushEnabled ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}
            Notificaciones del Navegador
          </CardTitle>
          <CardDescription>
            Recibí alertas directamente en tu navegador
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!pushSupported ? (
            <div className="text-center py-4 text-muted-foreground">
              <p>Tu navegador no soporta notificaciones push.</p>
            </div>
          ) : permission === 'denied' ? (
            <div className="text-center py-4 text-muted-foreground">
              <p>Las notificaciones están bloqueadas.</p>
              <p className="text-sm">Cambiá los permisos en la configuración del navegador.</p>
            </div>
          ) : pushEnabled ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-green-600">
                <Check className="h-5 w-5" />
                <span>Notificaciones activas</span>
              </div>
              <Button variant="outline" onClick={handleDisablePush}>
                Desactivar
              </Button>
            </div>
          ) : (
            <Button onClick={handleEnablePush} disabled={pushSubscription.isPending}>
              {pushSubscription.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Activando...
                </>
              ) : (
                <>
                  <Bell className="h-4 w-4 mr-2" />
                  Activar Notificaciones
                </>
              )}
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Telegram */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.161c-.18 1.897-.962 6.502-1.359 8.627-.168.9-.5 1.201-.82 1.23-.697.064-1.226-.461-1.901-.903-1.056-.692-1.653-1.123-2.678-1.799-1.185-.781-.417-1.21.258-1.911.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.139-5.062 3.345-.479.329-.913.489-1.302.481-.428-.009-1.252-.242-1.865-.442-.752-.244-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.831-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635.099-.002.321.023.465.141.121.099.154.232.17.306.015.074.034.24.019.475z"/>
            </svg>
            Telegram
          </CardTitle>
          <CardDescription>
            Recibí resúmenes y alertas en Telegram
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleTelegramLink} variant="outline">
            {telegramLink ? (
              <>
                <ExternalLink className="h-4 w-4 mr-2" />
                Abrir Telegram Bot
              </>
            ) : (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Cargando...
              </>
            )}
          </Button>
          {telegramLink && (
            <p className="text-sm text-muted-foreground mt-2">
              Bot: @{telegramLink.bot_username}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Notifications List */}
      <Card>
        <CardHeader>
          <CardTitle>Historial de Notificaciones</CardTitle>
          <CardDescription>
            {notifications?.length || 0} notificaciones
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : notifications?.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Bell className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No hay notificaciones</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications?.map((notification) => (
                <div
                  key={notification.id}
                  className={`flex items-start gap-3 p-4 rounded-lg border ${
                    notification.is_read ? 'bg-slate-800/30' : 'bg-card'
                  }`}
                >
                  <span className="text-2xl">{getNotificationIcon(notification.type)}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium truncate">{notification.title}</h4>
                      {!notification.is_read && (
                        <button
                          onClick={() => markAsRead.mutate(notification.id)}
                          className="text-xs text-primary hover:underline"
                        >
                          Marcar leída
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                    <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                      <span>
                        {format(new Date(notification.created_at), "d 'de' MMM, HH:mm", { locale: es })}
                      </span>
                      {notification.sent_push && <span>📱 Push</span>}
                      {notification.sent_telegram && <span>✈️ Telegram</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
