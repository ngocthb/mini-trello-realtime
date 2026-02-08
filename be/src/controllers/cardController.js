const cardService = require("../services/cardService");

const createCard = async (req, res) => {
  const userId = req.user.userId;
  const { name, description, boardId, color } = req.body;
  try {
    const card = await cardService.createCard(
      boardId,
      name,
      description,
      userId,
      color,
    );
    res.status(201).json(card);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateCard = async (req, res) => {
  const userId = req.user.userId;
  const { cardId } = req.params;
  const { name, description, position, color } = req.body;
  try {
    const result = await cardService.updateCard(
      cardId,
      name,
      description,
      color,
      userId,
    );
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getCardsByBoardId = async (req, res) => {
  const { boardId } = req.params;
  try {
    const cards = await cardService.getCardsByBoardId(boardId);
    res.status(200).json(cards);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const moveCard = async (req, res) => {
  const userId = req.user.userId;
  const { boardId, cardId, newPosition } = req.body;
  try {
    const result = await cardService.moveCard(
      boardId,
      cardId,
      newPosition,
      userId,
    );
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteCard = async (req, res) => {
  const userId = req.user.userId;
  const { cardId } = req.params;
  try {
    const result = await cardService.deleteCard(cardId, userId);
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getCardDetails = async (req, res) => {
  const userId = req.user.userId;
  const { cardId } = req.params;

  try {
    const result = await cardService.getCardDetails(cardId, userId);
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createCard,
  updateCard,
  getCardsByBoardId,
  moveCard,
  deleteCard,
  getCardDetails,
};
