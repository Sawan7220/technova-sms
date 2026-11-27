import prisma from '../prisma';

export const sendNotification = async (userId: string, title: string, message: string, type: 'INFO' | 'WARNING' | 'SUCCESS' | 'ERROR' = 'INFO') => {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId,
        title,
        message,
        type,
      },
    });
    // In a real-time app, you would also trigger a WebSocket/Socket.io emit here.
    return notification;
  } catch (error) {
    console.error('Failed to send notification', error);
  }
};
