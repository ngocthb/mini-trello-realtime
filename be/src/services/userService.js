const { db } = require("../config/firebase");
const { USERS_COLLECTION } = require("../constants/collections");

const getAllUsers = async () => {
  const snapshot = await db.collection(USERS_COLLECTION).get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};

const getProfileById = async (userId) => {
  const userSnap = await db.collection(USERS_COLLECTION).doc(userId).get();
  if (!userSnap.exists) {
    throw new Error(`User with id:" ${userId} " not found`);
  }
  const userData = userSnap.data();
  const data = {
    id: userSnap.id,
    ...userData,
  };
  return {
    message: "Profile fetched successfully",
    data: data,
  };
};

const searchUsersByEmail = async (email) => {
  if (!email) return [];

  const snapshot = await db
    .collection(USERS_COLLECTION)
    .where("email", ">=", email)
    .where("email", "<=", email + "\uf8ff")
    .get();

  const users = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
  return { message: "Users fetched successfully", data: users };
};

const updateProfile = async (userId, profileData) => {
  const userRef = db.collection(USERS_COLLECTION).doc(userId);
  await userRef.update(profileData);
  return { message: "Profile updated successfully" };
};

//============================================

const getEmailById = async (userId) => {
  const userSnap = await db.collection(USERS_COLLECTION).doc(userId).get();
  if (!userSnap.exists) {
    throw new Error(`User with id:" ${userId} " not found`);
  }
  const userData = userSnap.data();
  return userData.email;
};

const getMembersOfBoard = async (memberIds) => {
  if (memberIds.length === 0) return [];

  const userSnaps = await Promise.all(
    memberIds.map((id) => db.collection(USERS_COLLECTION).doc(id).get()),
  );

  return userSnaps
    .filter((snap) => snap.exists)
    .map((snap) => ({
      id: snap.id,
      name: snap.data().name,
      email: snap.data().email,
      avatar: snap.data().avatar || null,
    }));
};

module.exports = {
  getAllUsers,
  getEmailById,
  getProfileById,
  searchUsersByEmail,
  getMembersOfBoard,
  updateProfile,
};
