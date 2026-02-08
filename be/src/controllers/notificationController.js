const notificationService = require("../services/notificationService");

const readNotification = async (req, res) => {
  try {
    const { notificationId } = req.params;
    const result = await notificationService.readNotification(notificationId);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

module.exports = {
  readNotification,
};
