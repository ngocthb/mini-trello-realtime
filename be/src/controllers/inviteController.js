const inviteService = require("../services/inviteService");

const inviteMembers = async (req, res) => {
  const userId = req.user.userId;
  const { memberIds, boardId } = req.body;
  try {
    const result = await inviteService.createInvites(
      boardId,
      memberIds,
      userId,
    );
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const acceptInviteByToken = async (req, res) => {
  const { token } = req.query;
  try {
    const result = await inviteService.acceptInviteByToken(token);
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateInvite = async (req, res) => {
  const userId = req.user.userId;
  const { inviteId } = req.params;
  const { status } = req.body;
  try {
    const result = await inviteService.updateInvite(inviteId, userId, status);
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getMyInvites = async (req, res) => {
  const userId = req.user.userId;
  try {
    const result = await inviteService.getMyInvites(userId);
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getSentInvites = async (req, res) => {
  const userId = req.user.userId;
  try {
    const result = await inviteService.getSentInvites(userId);
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
module.exports = {
  inviteMembers,
  acceptInviteByToken,
  updateInvite,
  getMyInvites,
  getSentInvites,
};
