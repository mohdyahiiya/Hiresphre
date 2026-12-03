const Notification = require('../models/Notification');

const createNotification = async ({ req, userId, message, type = 'GENERAL', relatedId = null }) => {
  try {
    if (!userId || !message) return null;
    const notification = await Notification.create({
      userId,
      message,
      type,
      relatedId,
    });

    const io = req?.app?.get('io');
    if (io) {
      io.to(userId.toString()).emit('notification:new', notification);
    }

    return notification;
  } catch (err) {
    console.error('Notification error:', err.message);
    return null;
  }
};

module.exports = createNotification;
