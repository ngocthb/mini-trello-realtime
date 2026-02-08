const userService = require("../services/userService");

const getUsers = async (req, res) => {
  try {
    const users = await userService.getAllUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getUserProfileByToken = async (req, res) => {
  try {
    const userId = req.user.userId;
    const userProfile = await userService.getProfileById(userId);
    res.status(200).json(userProfile);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const searchUsersByEmail = async (req, res) => {
  const { email } = req.query;
  try {
    const users = await userService.searchUsersByEmail(email);
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateProfile = async (req, res) => {
  const userId = req.user.userId;
  const profileData = req.body;
  try {
    const result = await userService.updateProfile(userId, profileData);
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await userService.getAllUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getUsers,
  getUserProfileByToken,
  searchUsersByEmail,
  updateProfile,
  getAllUsers,
};
