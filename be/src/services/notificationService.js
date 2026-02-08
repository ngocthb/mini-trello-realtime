const { db, admin } = require("../config/firebase");

const { NOTIFICATIONS_COLLECTION } = require("../constants/collections");

const createNotification = async (userId, title, message, type) => {
  if (!userId || !title || !message) {
    throw new Error("User ID, title and message are required");
  }
  const ref = db.collection(NOTIFICATIONS_COLLECTION).doc();

  await ref.set({
    userId: userId,
    title: title,
    message: message,
    type: type || "info",
    isRead: false,
    createdAt: new Date(),
  });
  return {
    message: "Notification created successfully",
    data: {
      id: ref.id,
      title: title,
      message: message,
    },
  };
};

const readNotification = async (notificationId) => {
  if (!notificationId) {
    throw new Error("Notification ID is required");
  }
  const ref = db.collection(NOTIFICATIONS_COLLECTION).doc(notificationId);
  const snap = await ref.get();
  if (!snap.exists) {
    throw new Error("Notification not found");
  }
  await ref.update({
    isRead: true,
  });
  return {
    message: "Notification marked as read",
  };
};

module.exports = {
  createNotification,
  readNotification,
};
