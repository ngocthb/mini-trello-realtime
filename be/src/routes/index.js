const express = require("express");
const userRoutes = require("./userRoute");
const authRoutes = require("./authRoutes");
const boardRoutes = require("./boardRoutes");
const inviteRoutes = require("./invitesRoutes");
const cardRoutes = require("./cardRoutes");
const taskRoutes = require("./taskRoutes");
const githubRoutes = require("./githubRoutes");
const notificationRoutes = require("./notificationRoutes");
const router = express.Router();

router.use("/users", userRoutes);
router.use("/auth", authRoutes);
router.use("/boards", boardRoutes);
router.use("/invites", inviteRoutes);
router.use("/cards", cardRoutes);
router.use("/tasks", taskRoutes);
router.use("/repositories", githubRoutes);
router.use("/notifications", notificationRoutes);

module.exports = router;
