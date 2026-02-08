const { db } = require("../config/firebase");
const {
  TASKS_COLLECTION,
  USERS_COLLECTION,
  GITHUB_COLLECTION,
} = require("../constants/collections");
const { createNotification } = require("./notificationService");

const { TO_DO, TASK_ASSIGNED } = require("../constants/status");
const { checkMemberInCard } = require("./cardService");

const createTask = async (
  name,
  description,
  userId,
  cardId,
  color,
  expiredAt,
) => {
  if (!name || !cardId) {
    throw new Error("Name and Card ID are required");
  }
  const cardRef = db.collection("cards").doc(cardId);
  const cardSnap = await cardRef.get();
  if (!cardSnap.exists) {
    throw new Error("Card not found");
  }

  const ref = db.collection(TASKS_COLLECTION).doc();

  if (checkMemberInCard(cardId, userId) === false) {
    throw new Error("User is not available in the card");
  }
  const taskSnap = await db
    .collection(TASKS_COLLECTION)
    .where("cardId", "==", cardId)
    .get();
  const position = taskSnap.size;

  await ref.set({
    name: name,
    cardId: cardId,
    description: description || "",
    position: position,
    members: [],
    createdBy: userId,
    expiredAt: expiredAt || null,
    color: color || "Blue",
    createdAt: new Date(),
    status: TO_DO,
  });
  return {
    message: "Task created successfully",
    data: {
      id: ref.id,
      name: name,
      description: description || "",
    },
  };
};

const updateTask = async (
  taskId,
  name,
  description,
  color,
  expiredAt,
  status,
  userId,
) => {
  const taskRef = db.collection(TASKS_COLLECTION).doc(taskId);
  const taskSnap = await taskRef.get();
  if (!taskSnap.exists) {
    throw new Error("Task not found");
  }
  if (checkMemberInCard(taskSnap.data().cardId, userId) === false) {
    throw new Error("User is not available in the card");
  }
  await taskRef.update({
    name: name,
    description: description,
    color: color,
    expiredAt: expiredAt,
    status: status,
    updatedAt: new Date(),
  });
  return { message: "Task updated successfully" };
};

const deleteTask = async (taskId, userId) => {
  const taskRef = db.collection(TASKS_COLLECTION).doc(taskId);
  const taskSnap = await taskRef.get();
  if (!taskSnap.exists) {
    throw new Error("Task not found");
  }
  const githubSnap = await db
    .collection(GITHUB_COLLECTION)
    .where("taskId", "==", taskId)
    .get();
  if (githubSnap.size > 0) {
    await githubSnap.docs[0].ref.delete();
  }
  if (checkMemberInCard(taskSnap.data().cardId, userId) === false) {
    throw new Error("User is not available in the card");
  }
  const deletedTask = taskSnap.data();
  const deletedPosition = deletedTask.position;
  const cardId = deletedTask.cardId;
  await db.runTransaction(async (transaction) => {
    const tasksSnapshot = await transaction.get(
      db
        .collection(TASKS_COLLECTION)
        .where("cardId", "==", cardId)
        .where("position", ">", deletedPosition),
    );
    transaction.delete(taskRef);
    tasksSnapshot.docs.forEach((doc) => {
      transaction.update(doc.ref, {
        position: doc.data().position - 1,
        updatedAt: new Date(),
      });
    });
  });

  return { message: "Task deleted successfully" };
};

const moveTask = async (cardId, taskId, newPosition, userId) => {
  if (!Number.isInteger(newPosition) || newPosition < 0) {
    throw new Error("Invalid new position");
  }
  if (!cardId || !taskId) {
    throw new Error("Card ID and Task ID are required");
  }
  const tasksRef = db.collection(TASKS_COLLECTION);
  await db.runTransaction(async (item) => {
    const taskRef = tasksRef.doc(taskId);
    const taskSnap = await item.get(taskRef);
    if (!taskSnap.exists) {
      throw new Error("Task not found");
    }

    const task = taskSnap.data();
    const oldCardId = task.cardId;

    const isMovingToAnotherCard = oldCardId !== cardId;

    if (isMovingToAnotherCard) {
      const oldCardSnapshot = await item.get(
        tasksRef.where("cardId", "==", oldCardId).orderBy("position"),
      );
      const newCardSnapshot = await item.get(
        tasksRef.where("cardId", "==", cardId).orderBy("position"),
      );

      const newCardTaskCount = newCardSnapshot.size;
      if (newPosition >= newCardTaskCount) {
        newPosition = newCardTaskCount;
      }

      oldCardSnapshot.docs.forEach((doc) => {
        if (doc.id !== taskId) {
          const ref = tasksRef.doc(doc.id);
          const pos = doc.data().position;
          if (pos > task.position) {
            item.update(ref, { position: pos - 1 });
          }
        }
      });

      newCardSnapshot.docs.forEach((doc) => {
        const ref = tasksRef.doc(doc.id);
        const pos = doc.data().position;
        if (pos >= newPosition) {
          item.update(ref, { position: pos + 1 });
        }
      });

      item.update(taskRef, {
        cardId: cardId,
        position: newPosition,
        updatedAt: new Date(),
      });
    } else {
      const snapshot = await item.get(
        tasksRef.where("cardId", "==", cardId).orderBy("position"),
      );
      const position = snapshot.size;
      if (newPosition >= position) {
        newPosition = position - 1;
      }
      const oldPosition = task.position;
      if (oldPosition === newPosition) return;

      snapshot.docs.forEach((doc) => {
        if (doc.id === taskId) return;

        const ref = tasksRef.doc(doc.id);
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
      item.update(taskRef, { position: newPosition, updatedAt: new Date() });
    }
  });
  return { message: "Task moved successfully" };
};

const getMembersByTaskId = async (taskId, userId) => {
  const taskRef = db.collection(TASKS_COLLECTION).doc(taskId);
  const taskSnap = await taskRef.get();
  if (!taskSnap.exists) {
    throw new Error("Task not found");
  }

  const members = taskSnap.data().members || [];
  const memberDetails = [];
  for (const memberId of members) {
    const userRef = db.collection(USERS_COLLECTION).doc(memberId);
    const userSnap = await userRef.get();
    if (userSnap.exists) {
      memberDetails.push({
        id: userSnap.id,
        name: userSnap.data().name,
        email: userSnap.data().email,
      });
    }
  }
  return { message: "Members fetched successfully", data: memberDetails };
};

const getTaskDetailsById = async (taskId, userId) => {
  const taskRef = db.collection(TASKS_COLLECTION).doc(taskId);
  const taskSnap = await taskRef.get();
  if (!taskSnap.exists) {
    throw new Error("Task not found");
  }
  if (checkMemberInCard(taskSnap.data().cardId, userId) === false) {
    throw new Error("User is not available in the card");
  }
  return { message: "Task fetched successfully", data: taskSnap.data() };
};

const getTasksByCardId = async (cardId, userId) => {
  if (checkMemberInCard(cardId, userId) === false) {
    throw new Error("User is not available in the card");
  }
  const snapshot = await db
    .collection(TASKS_COLLECTION)
    .where("cardId", "==", cardId)
    .get();
  const data = snapshot.docs
    .map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    .sort((a, b) => a.position - b.position);
  return { message: "Tasks fetched successfully", data };
};

const addMembersToTask = async (taskId, memberIds, userId) => {
  const taskRef = db.collection(TASKS_COLLECTION).doc(taskId);
  const taskSnap = await taskRef.get();
  if (!taskSnap.exists) {
    throw new Error("Task not found");
  }
  if (checkMemberInCard(taskSnap.data().cardId, userId) === false) {
    throw new Error("User is not available in the card");
  }
  const existingMembers = taskSnap.data().members || [];
  const updatedMembers = Array.from(
    new Set([...existingMembers, ...memberIds]),
  );
  for (const memberId of memberIds) {
    await createNotification(
      memberId,
      "Task Assignment",
      `You have been added to the task "${taskSnap.data().name}".`,
      TASK_ASSIGNED,
    );
  }

  await taskRef.update({
    members: updatedMembers,
    updatedAt: new Date(),
  });
  return { message: "Members added to task successfully" };
};

const updateStatusTask = async (taskId, status) => {
  const taskRef = db.collection(TASKS_COLLECTION).doc(taskId);
  const taskSnap = await taskRef.get();
  if (!taskSnap.exists) {
    throw new Error("Task not found");
  }
  await taskRef.update({
    status: status,
    updatedAt: new Date(),
  });
  return { message: "Task status updated successfully" };
};

//===================================

module.exports = {
  createTask,
  updateTask,
  deleteTask,
  moveTask,
  getMembersByTaskId,
  getTaskDetailsById,
  getTasksByCardId,
  addMembersToTask,
  updateStatusTask,
};
