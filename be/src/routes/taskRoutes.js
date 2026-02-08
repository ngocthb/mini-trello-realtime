const express = require("express");
const router = express.Router();
const taskController = require("../controllers/taskController");
const { decodeToken } = require("../middlewares/authMiddleware");

router.post("/", decodeToken, taskController.createTask);
router.put("/move", decodeToken, taskController.moveTask);
router.get("/:cardId", decodeToken, taskController.getTasksByCardId);
router.get("/details/:taskId", decodeToken, taskController.getTaskDetailsById);
router.post("/add-members", decodeToken, taskController.addMembersToTask);
router.delete("/:taskId", decodeToken, taskController.deleteTask);
router.put("/update-status", decodeToken, taskController.updateStatusTask);

module.exports = router;
