const { db } = require("../config/firebase");
const {
  INVITES_COLLECTION,
  BOARDS_COLLECTION,
} = require("../constants/collections");
const { getEmailById } = require("./userService");
const { getBoardNameById } = require("./boardService");
const { sendInviteMail } = require("../utils/sendMail");
const { addMemberToBoard } = require("./boardService");
const { createNotification } = require("./notificationService");
const { PENDING, ACCEPTED, REJECTED, INVITED } = require("../constants/status");
const crypto = require("crypto");

const createInvites = async (boardId, memberIds, userId) => {
  if (!boardId) {
    throw new Error("BoardId is required");
  }
  if (!Array.isArray(memberIds) || memberIds.length === 0) {
    throw new Error("MemberIds must be a non-empty array");
  }
  if (memberIds.includes(userId)) {
    throw new Error("Cannot invite yourself");
  }
  const inviterEmail = await getEmailById(userId);
  const boardName = await getBoardNameById(boardId);
  const batch = db.batch();
  for (const memberId of memberIds) {
    const memberEmail = await getEmailById(memberId);
    const inviteRef = db.collection(INVITES_COLLECTION).doc();
    const token = generateInviteToken();
    batch.set(inviteRef, {
      boardId,
      invitedBy: userId,
      memberId,
      status: PENDING,
      token,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    const acceptLink = `http://localhost:3000/invites/accept?token=${token}`;
    await createNotification(
      memberId,
      "Board Invitation",
      `You have been invited to join the board "${boardName}" by ${inviterEmail}.`,
      INVITED,
    );
    await sendInviteMail(memberEmail, boardName, inviterEmail, acceptLink);
  }

  await batch.commit();

  return {
    message: "Invites sent successfully",
    totalInvites: memberIds.length,
  };
};

const updateInvite = async (inviteId, memberId, status) => {
  const inviteRef = db.collection(INVITES_COLLECTION).doc(inviteId);
  const inviteSnap = await inviteRef.get();
  const statusData = status === "accepted" ? ACCEPTED : REJECTED;
  if (!inviteSnap.exists) {
    throw new Error("Invite not found");
  }

  const inviteData = inviteSnap.data();
  if (inviteData.memberId !== memberId) {
    throw new Error("Unauthorized action");
  }
  if (inviteData.status !== PENDING) {
    throw new Error("Invite already handled");
  }
  await inviteRef.update({
    status: statusData,
    respondedAt: new Date(),
  });
  await addMemberToBoard(inviteData.boardId, memberId);
  return { message: "Invite accepted successfully" };
};

const acceptInviteByToken = async (token) => {
  const snap = await db
    .collection(INVITES_COLLECTION)
    .where("token", "==", token)
    .limit(1)
    .get();

  if (snap.empty) {
    throw new Error("Invalid or expired invite");
  }

  const inviteDoc = snap.docs[0];
  const inviteData = inviteDoc.data();

  if (inviteData.status !== PENDING) {
    throw new Error("Invite already handled");
  }

  if (inviteData.expiresAt.toDate() < new Date()) {
    throw new Error("Invite expired");
  }

  await inviteDoc.ref.update({
    status: ACCEPTED,
    respondedAt: new Date(),
  });

  await addMemberToBoard(inviteData.boardId, inviteData.memberId);

  return { message: "Invite accepted successfully" };
};

const generateInviteToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

const getMyInvites = async (memberId) => {
  const snap = await db
    .collection(INVITES_COLLECTION)
    .where("memberId", "==", memberId)
    .get();

  const snapBoards = await db.collection(BOARDS_COLLECTION).get();

  const boardsMap = {};
  snapBoards.docs.forEach((doc) => {
    boardsMap[doc.id] = {
      id: doc.id,
      ...doc.data(),
    };
  });
  const invites = snap.docs
    .map((doc) => {
      const inviteData = doc.data();
      return {
        id: doc.id,
        ...inviteData,
        boardData: boardsMap[inviteData.boardId] || null,
      };
    })
    .sort((a, b) => b.createdAt.toDate() - a.createdAt.toDate());

  return {
    message: "Invites fetched successfully",
    data: invites,
  };
};

const getSentInvites = async (invitedBy) => {
  const snap = await db
    .collection(INVITES_COLLECTION)
    .where("invitedBy", "==", invitedBy)
    .get();

  const snapBoards = await db.collection(BOARDS_COLLECTION).get();

  const boardsMap = {};
  snapBoards.docs.forEach((doc) => {
    boardsMap[doc.id] = {
      id: doc.id,
      ...doc.data(),
    };
  });
  const invites = snap.docs
    .map((doc) => {
      const inviteData = doc.data();
      return {
        id: doc.id,
        ...inviteData,
        boardData: boardsMap[inviteData.boardId] || null,
      };
    })
    .sort((a, b) => b.createdAt.toDate() - a.createdAt.toDate());

  return {
    message: "Invites fetched successfully",
    data: invites,
  };
};

module.exports = {
  createInvites,
  acceptInviteByToken,
  updateInvite,
  getMyInvites,
  getSentInvites,
};
