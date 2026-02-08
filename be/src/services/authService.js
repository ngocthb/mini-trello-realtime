const { db } = require("../config/firebase");
const { signToken } = require("../config/jwt");
const { USERS_COLLECTION } = require("../constants/collections");
const axios = require("axios");
const jwt = require("jsonwebtoken");

const generateCode = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

const createOrUpdateVerification = async (email) => {
  const code = generateCode();
  const expiredAt = Date.now() + 5 * 60 * 1000;
  const snapshot = await db
    .collection(USERS_COLLECTION)
    .where("email", "==", email)
    .limit(1)
    .get();

  if (snapshot.empty) {
    const lowecaseEmail = email.toLowerCase();
    const ref = db.collection(USERS_COLLECTION).doc();
    await ref.set({
      email: lowecaseEmail,
      verificationCode: code,
      codeExpiredAt: expiredAt,
      createdAt: new Date(),
    });
    return code;
  }

  const userRef = snapshot.docs[0].ref;
  await userRef.update({
    verificationCode: code,
    codeExpiredAt: expiredAt,
  });

  return code;
};

const verifyCode = async (email, code) => {
  const snapshot = await db
    .collection(USERS_COLLECTION)
    .where("email", "==", email)
    .limit(1)
    .get();
  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  const user = doc.data();
  if (user.verificationCode !== code || Date.now() > user.codeExpiredAt) {
    return null;
  }

  const token = signToken({
    userId: doc.id,
    email: user.email,
  });
  return token;
};

const githubCallback = async (code) => {
  const tokenRes = await axios.post(
    "https://github.com/login/oauth/access_token",
    {
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
    },
    { headers: { Accept: "application/json" } },
  );

  const accessToken = tokenRes.data.access_token;

  const userRes = await axios.get("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const emailRes = await axios.get("https://api.github.com/user/emails", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const primaryEmail = emailRes.data.find((e) => e.primary)?.email;

  const githubUser = userRes.data;

  let userSnap = await db
    .collection("users")
    .where("githubId", "==", githubUser.id)
    .limit(1)
    .get();

  let userId;

  if (userSnap.empty) {
    const ref = db.collection("users").doc();
    await ref.set({
      githubId: githubUser.id,
      username: githubUser.login,
      githubAccessToken: accessToken,
      email: primaryEmail,
      avatar: githubUser.avatar_url,
      createdAt: new Date(),
    });
    userId = ref.id;
  } else {
    userId = userSnap.docs[0].id;
  }

  const token = signToken({ userId, email: primaryEmail });
  console.log(token);
  return {
    token,
    userId,
  };
};

module.exports = {
  createOrUpdateVerification,
  verifyCode,
  githubCallback,
};
