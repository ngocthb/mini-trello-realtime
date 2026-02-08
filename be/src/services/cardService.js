const { db, admin } = require("../config/firebase");
const {
  CARDS_COLLECTION,
  BOARDS_COLLECTION,
  TASKS_COLLECTION,
  GITHUB_COLLECTION,
} = require("../constants/collections");

const createCard = async (boardId, name, description, userId, color) => {
  if (!name || !description || !boardId) {
    throw new Error("Board Id, name and description are required");
  }
  const boardRef = db.collection(BOARDS_COLLECTION).doc(boardId);
  const boardSnap = await boardRef.get();
  if (!boardSnap.exists) {
    throw new Error("Board not found");
  }
  if (!boardSnap.data().members.includes(userId)) {
    throw new Error("User is not a member of the board");
  }
  const cardSnap = await db
    .collection(CARDS_COLLECTION)
    .where("boardId", "==", boardId)
    .get();

  const position = cardSnap.size;

  const ref = db.collection(CARDS_COLLECTION).doc();

  await ref.set({
    name: name,
    description: description,
    boardId: boardId,
    position: position,
    createdBy: userId,
    color: color || "blue",
    createdAt: new Date(),
  });
  return {
    message: "Card created successfully",
    data: {
      id: ref.id,
      name: name,
      description: description,
    },
  };
};

const updateCard = async (cardId, name, description, color, userId) => {
  const cardRef = db.collection(CARDS_COLLECTION).doc(cardId);
  const cardSnap = await cardRef.get();
  if (!cardSnap.exists) {
    throw new Error("Card not found");
  }

  await cardRef.update({
    name: name,
    description: description,
    color: color,
    updatedAt: new Date(),
  });
  return { message: "Card updated successfully" };
};

const moveCard = async (boardId, cardId, newPosition, userId) => {
  if (!Number.isInteger(newPosition) || newPosition < 0) {
    throw new Error("Invalid new position");
  }
  const cardsRef = db.collection(CARDS_COLLECTION);
  await db.runTransaction(async (item) => {
    const cardRef = cardsRef.doc(cardId);
    const cardSnap = await item.get(cardRef);
    if (!cardSnap.exists) {
      throw new Error("Card not found");
    }
    const card = cardSnap.data();

    const oldPosition = card.position;
    if (oldPosition === newPosition) return;
    const snapshot = await item.get(
      cardsRef.where("boardId", "==", boardId).orderBy("position"),
    );
    const position = snapshot.size;
    if (newPosition >= position) {
      newPosition = position - 1;
    }
    snapshot.docs.forEach((doc) => {
      // Skip card đang được move
      if (doc.id === cardId) return;

      const ref = cardsRef.doc(doc.id);
      const pos = doc.data().position;
      if (oldPosition < newPosition) {
        if (pos > oldPosition && pos <= newPosition) {
          item.update(ref, { position: pos - 1 });
        }
      }
      if (oldPosition > newPosition) {
        if (pos >= newPosition && pos < oldPosition) {
          item.update(ref, { position: pos + 1 });
        }
      }
    });

    item.update(cardRef, { position: newPosition });
  });
  return { message: "Card moved successfully" };
};

const getCardsByBoardId = async (boardId) => {
  const snapshot = await db
    .collection(CARDS_COLLECTION)
    .where("boardId", "==", boardId)
    .get();
  const getTasksOfCard = async (cardId) => {
    const tasksSnap = await db
      .collection(TASKS_COLLECTION)
      .where("cardId", "==", cardId)
      .get();
    return tasksSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  };
  const data = await Promise.all(
    snapshot.docs.map(async (doc) => {
      const tasks = await getTasksOfCard(doc.id);

      return {
        id: doc.id,
        ...doc.data(),
        tasks,
      };
    }),
  );
  data.sort((a, b) => a.position - b.position);
  return { message: "Cards fetched successfully", data };
};

const deleteCard = async (cardId, userId) => {
  const cardRef = db.collection(CARDS_COLLECTION).doc(cardId);
  const cardSnap = await cardRef.get();
  if (!cardSnap.exists) {
    throw new Error("Card not found");
  }
  if (cardSnap.data().createdBy !== userId) {
    throw new Error("User is not the creator of the card");
  }

  const deletedCard = cardSnap.data();
  const deletedPosition = deletedCard.position;
  const boardId = deletedCard.boardId;

  await db.runTransaction(async (transaction) => {
    const cardsSnapshot = await transaction.get(
      db
        .collection(CARDS_COLLECTION)
        .where("boardId", "==", boardId)
        .where("position", ">", deletedPosition),
    );
    transaction.delete(cardRef);
    cardsSnapshot.docs.forEach((doc) => {
      transaction.update(doc.ref, {
        position: doc.data().position - 1,
        updatedAt: new Date(),
      });
    });
  });

  return { message: "Card deleted successfully" };
};

const getCardDetails = async (cardId, userId) => {
  const cardDoc = await db.collection(CARDS_COLLECTION).doc(cardId).get();

  const cardData = {
    id: cardDoc.id,
    ...cardDoc.data(),
  };
  const taskSnap = await db
    .collection(TASKS_COLLECTION)
    .where("cardId", "==", cardId)
    .get();
  const taskIds = taskSnap.docs.map((doc) => doc.id);

  let githubMap = {};
  if (taskIds.length > 0) {
    const githubSnap = await db
      .collection(GITHUB_COLLECTION)
      .where("taskId", "in", taskIds.slice(0, 10))
      .get();

    githubSnap.docs.forEach((doc) => {
      githubMap[doc.data().taskId] = {
        id: doc.id,
        ...doc.data(),
      };
    });
  }
  const tasks = taskSnap.docs.map((taskDoc) => ({
    id: taskDoc.id,
    ...taskDoc.data(),
    github: githubMap[taskDoc.id] || null,
  }));
  return {
    message: "Card details fetched successfully",
    data: {
      card: cardData,
      tasks,
    },
  };
};

//==================================

const checkMemberInCard = async (cardId, userId) => {
  const cardRef = db.collection(CARDS_COLLECTION).doc(cardId);
  const cardSnap = await cardRef.get();
  if (!cardSnap.exists) {
    throw new Error("Card not found");
  }
  const boardSnap = await db
    .collection(BOARDS_COLLECTION)
    .doc(cardSnap.data().boardId)
    .get();
  if (!boardSnap.data().members.includes(userId)) {
    return false;
  }
  return true;
};

const getCardsOfBoard = async (boardId) => {
  const cardSnap = await db
    .collection(CARDS_COLLECTION)
    .where("boardId", "==", boardId)
    .get();
  const cards = cardSnap.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
  return cards;
};

module.exports = {
  createCard,
  updateCard,
  getCardsByBoardId,
  moveCard,
  deleteCard,
  checkMemberInCard,
  getCardsOfBoard,
  getCardDetails,
};
