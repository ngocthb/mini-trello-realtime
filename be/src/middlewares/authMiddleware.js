const { verifyToken } = require("../config/jwt");
const { db } = require("../config/firebase");
const { USERS_COLLECTION } = require("../constants/collections");

const decodeToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token" });
  const token = authHeader.split(" ")[1];
  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

const getGithubAccessToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token" });
  const token = authHeader.split(" ")[1];
  try {
    const decoded = verifyToken(token);
    const userId = decoded.userId;

    const userRef = db.collection(USERS_COLLECTION).doc(userId);
    const doc = await userRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: "User not found" });
    }

    const user = doc.data();
    if (!user.githubAccessToken) {
      return res.status(404).json({ error: "GitHub token not found" });
    }

    req.githubAccessToken = user.githubAccessToken;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

module.exports = { decodeToken, getGithubAccessToken };
