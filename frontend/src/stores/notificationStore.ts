import { create } from 'zustand';
import { NotificationItem } from '../types';
import { axiosClient } from '../api/axiosClient';

interface NotificationState {
  notifications: NotificationItem[];
  unreadCount: number;
  fetchNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  addNotification: (item: NotificationItem) => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,

  fetchNotifications: async () => {
    try {
      const res = await axiosClient.get('/notifications');
      const list: NotificationItem[] = res.data.data;
      const unread = list.filter((n) => !n.isRead).length;
      set({ notifications: list, unreadCount: unread });
    } catch (err) {
      // ignore
    }
  },

  markAsRead: async (id) => {
    try {
      await axiosClient.patch(`/notifications/${id}/read`);
      const updated = get().notifications.map((n) => (n._id === id ? { ...n, isRead: true } : n));
      const unread = updated.filter((n) => !n.isRead).length;
      set({ notifications: updated, unreadCount: unread });
    } catch (err) {
      // ignore
    }
  },

  addNotification: (item) => {
    const list = [item, ...get().notifications];
    set({ notifications: list, unreadCount: get().unreadCount + 1 });
  }
}));
