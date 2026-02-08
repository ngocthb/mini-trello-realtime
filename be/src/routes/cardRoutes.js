const express = require("express");
const router = express.Router();
const cardController = require("../controllers/cardController");
const { decodeToken } = require("../middlewares/authMiddleware");

router.post("/", decodeToken, cardController.createCard);
router.get("/board/:boardId", decodeToken, cardController.getCardsByBoardId);
router.put("/move", decodeToken, cardController.moveCard);
router.put("/:cardId", decodeToken, cardController.updateCard);
router.delete("/:cardId", decodeToken, cardController.deleteCard);
router.get("/:cardId/details", decodeToken, cardController.getCardDetails);

module.exports = router;
