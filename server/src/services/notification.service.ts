import prisma from '../prisma';

interface SendNotificationParams {
  userId: string;
  title: string;
  message: string;
  type: string;
}

export const NotificationService = {
  send: async (data: SendNotificationParams) => {
    try {
      await prisma.notification.create({
        data
      });
    } catch (error) {
      console.error('Failed to send notification', error);
    }
  },

  sendToRole: async (role: 'SUPER_ADMIN' | 'ADMIN' | 'FACULTY' | 'STUDENT', title: string, message: string, type: string) => {
    try {
      const users = await prisma.user.findMany({ where: { role, isActive: true } });
      const notifications = users.map(user => ({
        userId: user.id,
        title,
        message,
        type
      }));
      await prisma.notification.createMany({ data: notifications });
    } catch (error) {
      console.error('Failed to send role notifications', error);
    }
  },
  
  sendToAllStudents: async (title: string, message: string, type: string) => {
    return NotificationService.sendToRole('STUDENT', title, message, type);
  }
};
