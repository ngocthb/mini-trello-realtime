const taskService = require("../services/taskService");

const createTask = async (req, res) => {
  const userId = req.user.userId;
  const { name, description, cardId, color, expiredAt } = req.body;
  try {
    const task = await taskService.createTask(
      name,
      description,
      userId,
      cardId,
      color,
      expiredAt,
    );
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const moveTask = async (req, res) => {
  const userId = req.user.userId;
  const { cardId, taskId, newPosition } = req.body;
  try {
    const result = await taskService.moveTask(
      cardId,
      taskId,
      newPosition,
      userId,
    );
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getTaskDetailsById = async (req, res) => {
  const userId = req.user.userId;
  const { taskId } = req.params;
  try {
    const taskDetails = await taskService.getTaskDetailsById(taskId, userId);
    res.status(200).json(taskDetails);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getTasksByCardId = async (req, res) => {
  const userId = req.user.userId;
  const { cardId } = req.params;
  try {
    const tasks = await taskService.getTasksByCardId(cardId, userId);
    res.status(200).json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const addMembersToTask = async (req, res) => {
  const userId = req.user.userId;
  const { taskId, memberIds } = req.body;
  try {
    const result = await taskService.addMembersToTask(
      taskId,
      memberIds,
      userId,
    );
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteTask = async (req, res) => {
  const userId = req.user.userId;
  const { taskId } = req.params;
  try {
    const result = await taskService.deleteTask(taskId, userId);
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateStatusTask = async (req, res) => {
  const userId = req.user.userId;
  const { taskId, status } = req.body;
  try {
    const result = await taskService.updateStatusTask(taskId, status, userId);
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createTask,
  moveTask,
  getTaskDetailsById,
  getTasksByCardId,
  addMembersToTask,
  deleteTask,
  updateStatusTask,
};
