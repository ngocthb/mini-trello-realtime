const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notificationController");

router.put("/:notificationId", notificationController.readNotification);
module.exports = router;
