import { Notification } from '../models/Notification.model';
import { User } from '../models/User.model';
import { getSocketIO } from '../sockets/socket.server';

export class NotificationService {
  async getUserNotifications(userId: string) {
    return Notification.find({ userId }).sort({ createdAt: -1 }).limit(50);
  }

  async markAsRead(notificationId: string) {
    return Notification.findByIdAndUpdate(notificationId, { isRead: true, readAt: new Date() }, { new: true });
  }

  async markAllAsRead(userId: string) {
    await Notification.updateMany({ userId, isRead: false }, { isRead: true, readAt: new Date() });
  }

  async sendNotification(data: {
    userId: string;
    title: string;
    message: string;
    type: 'ORDER' | 'PAYMENT' | 'PRESCRIPTION' | 'PATHOLOGY' | 'REPORT' | 'SYSTEM' | 'PROMOTION';
    referenceId?: string;
  }) {
    const notif = await Notification.create(data);

    // Socket.IO real-time emission to target user room
    const io = getSocketIO();
    if (io) {
      io.to(`user_${data.userId}`).emit('notification', notif);
    }

    return notif;
  }

  async broadcastNotification(data: {
    title: string;
    message: string;
    type: 'ORDER' | 'PAYMENT' | 'PRESCRIPTION' | 'PATHOLOGY' | 'REPORT' | 'SYSTEM' | 'PROMOTION';
    targetRole?: string;
  }) {
    const filter: any = { status: 'ACTIVE' };
    if (data.targetRole) filter.role = data.targetRole;

    const users = await User.find(filter).select('_id');
    const docs = users.map((u) => ({
      userId: u._id,
      title: data.title,
      message: data.message,
      type: data.type
    }));

    await Notification.insertMany(docs);

    const io = getSocketIO();
    if (io) {
      io.emit('broadcast_notification', { title: data.title, message: data.message, type: data.type });
    }

    return { sentCount: docs.length };
  }
}

export const notificationService = new NotificationService();
