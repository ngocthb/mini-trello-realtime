const express = require("express");
const router = express.Router();
const inviteController = require("../controllers/inviteController");
const { decodeToken } = require("../middlewares/authMiddleware");

router.post("/", decodeToken, inviteController.inviteMembers);
router.get("/accept", inviteController.acceptInviteByToken);
router.put("/:inviteId", decodeToken, inviteController.updateInvite);
router.get("/", decodeToken, inviteController.getMyInvites);
router.get("/sent", decodeToken, inviteController.getSentInvites);

module.exports = router;
