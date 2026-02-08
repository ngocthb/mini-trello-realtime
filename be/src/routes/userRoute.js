const express = require("express");
const userController = require("../controllers/userController");
const { decodeToken } = require("../middlewares/authMiddleware");

const router = express.Router();

router.get("/profile", decodeToken, userController.getUserProfileByToken);
router.get("/search", decodeToken, userController.searchUsersByEmail);
router.put("/profile", decodeToken, userController.updateProfile);
router.get("/", userController.getAllUsers);

module.exports = router;
