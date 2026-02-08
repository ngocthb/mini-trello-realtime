const boardService = require("../services/boardService");

const createBoard = async (req, res) => {
  const userId = req.user.userId;
  const { name, description, isPrivate, color } = req.body;
  try {
    const board = await boardService.createBoard(
      name,
      description,
      isPrivate,
      userId,
      color,
    );
    res.status(201).json(board);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getBoardByUserId = async (req, res) => {
  const userId = req.user.userId;
  try {
    const boards = await boardService.getBoardByUserId(userId);
    res.status(200).json(boards);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getBoardDetails = async (req, res) => {
  const { boardId } = req.params;
  try {
    const board = await boardService.getBoardDetails(boardId);
    res.status(200).json(board);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateBoard = async (req, res) => {
  const userId = req.user.userId;
  const { boardId } = req.params;
  const { name, description, isFavorite, color, isPrivate } = req.body;
  try {
    const result = await boardService.updateBoard(
      boardId,
      isFavorite,
      name,
      description,
      color,
      userId,
      isPrivate,
    );
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteBoard = async (req, res) => {
  const userId = req.user.userId;
  const { boardId } = req.params;
  try {
    const result = await boardService.deleteBoard(boardId, userId);
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createBoard,
  getBoardByUserId,
  getBoardDetails,
  updateBoard,
  deleteBoard,
};
