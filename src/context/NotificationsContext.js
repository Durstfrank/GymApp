import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const NotificationsContext = createContext(null);

export function NotificationsProvider({ children }) {
  const { session } = useAuth();
  const [unread, setUnread] = useState(0);
  const [pushError, setPushError] = useState('');
  const userId = session?.user?.id;

  const reloadUnread = useCallback(async () => {
    if (!userId) {
      setUnread(0);
      return;
    }
    const [notifications, groups] = await Promise.all([
      supabase.from('notifications').select('id', { count: 'exact', head: true })
        .eq('user_id', userId).eq('read', false),
      supabase.from('notification_groups').select('id', { count: 'exact', head: true })
        .eq('user_id', userId).eq('read', false),
    ]);
    const queryError = notifications.error || groups.error;
    if (queryError) throw queryError;
    setUnread((notifications.count || 0) + (groups.count || 0));
  }, [userId]);

  const registerForPushNotifications = useCallback(async () => {
    if (!userId || Platform.OS === 'web' || !Device.isDevice) return;
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: 5,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#ff4d2e',
      });
    }
    let permission = await Notifications.getPermissionsAsync();
    if (!permission.granted) permission = await Notifications.requestPermissionsAsync();
    if (!permission.granted) throw new Error('Les notifications push sont désactivées.');
    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    const tokenResult = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    );
    const { error: updateError } = await supabase
      .from('profiles').update({ push_token: tokenResult.data }).eq('id', userId);
    if (updateError) throw updateError;
    setPushError('');
  }, [userId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      reloadUnread().catch((error) => setPushError(error.message));
    }, 0);
    return () => clearTimeout(timer);
  }, [reloadUnread]);

  useEffect(() => {
    if (userId) {
      const timer = setTimeout(() => {
        registerForPushNotifications().catch((error) => setPushError(error.message));
      }, 0);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [registerForPushNotifications, userId]);

  const value = useMemo(() => ({
    unread, pushError, reloadUnread, registerForPushNotifications,
  }), [unread, pushError, reloadUnread, registerForPushNotifications]);

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const value = useContext(NotificationsContext);
  if (!value) throw new Error('useNotifications must be used inside NotificationsProvider.');
  return value;
}
