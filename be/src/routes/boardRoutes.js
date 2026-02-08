const express = require("express");
const router = express.Router();
const boardController = require("../controllers/boardController");
const { decodeToken } = require("../middlewares/authMiddleware");

router.post("/", decodeToken, boardController.createBoard);
router.get("/", decodeToken, boardController.getBoardByUserId);
router.get("/:boardId", decodeToken, boardController.getBoardDetails);
router.put("/:boardId", decodeToken, boardController.updateBoard);
router.delete("/:boardId", decodeToken, boardController.deleteBoard);

module.exports = router;
