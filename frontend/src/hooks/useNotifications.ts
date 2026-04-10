import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/api/client';
import toast from 'react-hot-toast';

export interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  sent_push: boolean;
  sent_telegram: boolean;
  created_at: string;
}

export function useNotifications() {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const response = await apiClient.get<Notification[]>('/notifications/');
      return response.data;
    },
  });
}

export function useUnreadCount() {
  return useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: async () => {
      const response = await apiClient.get<{ unread_count: number }>('/notifications/unread-count/');
      return response.data.unread_count;
    },
    refetchInterval: 60000, // Refresh every minute
  });
}

export function useMarkAsRead() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.post(`/notifications/${id}/read/`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

export function usePushSubscription() {
  return useMutation({
    mutationFn: async ({ action, subscription }: { action: 'subscribe' | 'unsubscribe'; subscription?: PushSubscriptionJSON }) => {
      if (action === 'subscribe' && subscription) {
        const response = await apiClient.post('/notifications/push/', subscription);
        return response.data;
      } else {
        const response = await apiClient.delete('/notifications/push/');
        return response.data;
      }
    },
    onSuccess: (_, { action }) => {
      if (action === 'subscribe') {
        toast.success('Notificaciones activadas');
      } else {
        toast.success('Notificaciones desactivadas');
      }
    },
    onError: () => {
      toast.error('Error al cambiar configuración de notificaciones');
    },
  });
}

export function useTelegramLink() {
  return useQuery({
    queryKey: ['notifications', 'telegram'],
    queryFn: async () => {
      const response = await apiClient.get<{ link: string; bot_username: string }>('/notifications/telegram/link/');
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
}

// Check if service worker and push are supported
export function canSendPushNotifications(): boolean {
  return (
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

// Request notification permission
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    return 'denied';
  }
  return Notification.requestPermission();
}

// Subscribe to push notifications
export async function subscribeToPush(): Promise<PushSubscription | null> {
  if (!canSendPushNotifications()) {
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    
    // Check existing subscription
    const existingSubscription = await registration.pushManager.getSubscription();
    if (existingSubscription) {
      return existingSubscription;
    }

    // Get VAPID public key from server
    const response = await apiClient.get<{ vapid_public_key: string }>('/notifications/vapid-key/');
    const vapidPublicKey = response.data.vapid_public_key;

    // Subscribe
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
    });

    return subscription;
  } catch (error) {
    console.error('Push subscription failed:', error);
    return null;
  }
}

// Helper to convert VAPID key
function urlBase64ToUint8Array(base64String: string): BufferSource {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray.buffer;
}

// Register service worker
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) {
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js');
    return registration;
  } catch (error) {
    console.error('Service worker registration failed:', error);
    return null;
  }
}
