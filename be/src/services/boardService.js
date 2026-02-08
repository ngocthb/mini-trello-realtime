const { db, admin } = require("../config/firebase");
const {
  BOARDS_COLLECTION,
  USERS_COLLECTION,
  CARDS_COLLECTION,
} = require("../constants/collections");
const { getMembersOfBoard } = require("./userService");

const createBoard = async (name, description, isPrivate, userId, color) => {
  if (!name || !description) {
    throw new Error("Name and description are required");
  }
  const private = isPrivate === true ? true : false;

  const ref = db.collection(BOARDS_COLLECTION).doc();
  await ref.set({
    name: name,
    description: description,
    isPrivate: private,
    ownerId: userId,
    color: color || "blue",
    members: [userId],
    status: "active",
    createdAt: new Date(),
  });
  return {
    message: "Board created successfully",
    data: {
      id: ref.id,
      name: name,
      description: description,
    },
  };
};

const getBoardByUserId = async (userId) => {
  const boardSnap = await db
    .collection(BOARDS_COLLECTION)
    .where("members", "array-contains", userId)
    .where("status", "==", "active")
    .get();

  const getNumberOfCard = async (boardId) => {
    const cardSnap = await db
      .collection(CARDS_COLLECTION)
      .where("boardId", "==", boardId)
      .get();
    return cardSnap.size;
  };
  const getUserById = async (id) => {
    const userSnap = await db.collection(USERS_COLLECTION).doc(id).get();
    if (!userSnap.exists) return null;
    return {
      id: userSnap.id,
      ...userSnap.data(),
    };
  };

  const boards = await Promise.all(
    boardSnap.docs.map(async (doc) => {
      const boardData = doc.data();

      const [numberOfCard, members] = await Promise.all([
        getNumberOfCard(doc.id),
        Promise.all(boardData.members.map((id) => getUserById(id))),
      ]);

      return {
        id: doc.id,
        ...boardData,
        numberOfCard,
        members,
      };
    }),
  );

  const data = boards.sort((a, b) => {
    const timeA = a.updatedAt ?? a.createdAt;
    const timeB = b.updatedAt ?? b.createdAt;
    return timeB - timeA;
  });

  return {
    message: "Boards retrieved successfully",
    data: data,
  };
};

const getBoardDetails = async (boardId) => {
  const boardSnap = await db.collection(BOARDS_COLLECTION).doc(boardId).get();
  if (!boardSnap.exists) {
    throw new Error("Board not found");
  }
  const boardData = boardSnap.data();
  const [members, cardsSnap] = await Promise.all([
    getMembersOfBoard(boardData.members || []),
    db.collection(CARDS_COLLECTION).where("boardId", "==", boardId).get(),
  ]);
  const cards = cardsSnap.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    tasks: [],
  }));

  return {
    message: "Board details retrieved successfully",
    data: {
      id: boardSnap.id,
      name: boardData.name,
      description: boardData.description,
      isPrivate: boardData.isPrivate,
      color: boardData.color,
      members,
      cards,
    },
  };
};

const updateBoard = async (
  boardId,
  isFavorite,
  name,
  description,
  color,
  userId,
  isPrivate,
) => {
  const boardRef = db.collection(BOARDS_COLLECTION).doc(boardId);
  const boardSnap = await boardRef.get();
  if (!boardSnap.exists) {
    throw new Error("Board not found");
  }

  const favorite = isFavorite === true ? true : false;
  await boardRef.update({
    isFavorite: favorite,
    name: name,
    color: color,
    description: description,
    isPrivate: isPrivate === true ? true : false,
    updatedAt: new Date(),
  });
  return { message: "Board updated successfully" };
};

const deleteBoard = async (boardId, userId) => {
  const boardRef = db.collection(BOARDS_COLLECTION).doc(boardId);
  const boardSnap = await boardRef.get();
  if (!boardSnap.exists) {
    throw new Error("Board not found");
  }
  if (boardSnap.data().ownerId !== userId) {
    throw new Error("User is not the owner of the board");
  }
  await boardRef.update({
    status: "deleted",
    updatedAt: new Date(),
  });
  return { message: "Board deleted successfully" };
};

//============================================
const getBoardNameById = async (boardId) => {
  const boardSnap = await db.collection(BOARDS_COLLECTION).doc(boardId).get();
  if (!boardSnap.exists) {
    throw new Error("Board not found");
  }
  const boardData = boardSnap.data();
  return boardData.name;
};

const addMemberToBoard = async (boardId, memberId) => {
  const boardRef = db.collection(BOARDS_COLLECTION).doc(boardId);

  const boardSnap = await boardRef.get();
  if (!boardSnap.exists) {
    throw new Error("Board not found");
  }
  const userSnap = await db.collection(USERS_COLLECTION).doc(memberId).get();
  if (!userSnap.exists) {
    throw new Error("User not found");
  }
  await boardRef.update({
    members: admin.firestore.FieldValue.arrayUnion(memberId),
  });
  return { message: "Member added to board successfully" };
};

module.exports = {
  createBoard,
  getBoardByUserId,
  getBoardNameById,
  addMemberToBoard,
  getBoardDetails,
  updateBoard,
  deleteBoard,
};
