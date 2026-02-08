const githubApi = require("../config/github");
const {
  GITHUB_COLLECTION,
  TASKS_COLLECTION,
  CARDS_COLLECTION,
} = require("../constants/collections");
const { db } = require("../config/firebase");

const getRepoGithubInfo = async (repoFullName, accessToken, type) => {
  if (!type) {
    throw new Error("Type parameter is required");
  }

  if (!repoFullName || !accessToken) {
    throw new Error("Repository name and access token are required");
  }

  const headers = {
    Authorization: `Bearer ${accessToken}`,
  };

  try {
    if (type === "branches") {
      const res = await githubApi.get(`/repos/${repoFullName}/branches`, {
        headers,
      });
      return {
        message: "Branches fetched successfully",
        data: res.data.map((b) => ({
          name: b.name,
          commitSha: b.commit.sha,
        })),
      };
    } else if (type === "pulls") {
      const res = await githubApi.get(`/repos/${repoFullName}/pulls`, {
        headers,
      });
      return {
        message: "Pull requests fetched successfully",
        data: res.data.map((p) => ({
          title: p.title,
          prNumber: p.number,
        })),
      };
    } else if (type === "issues") {
      const res = await githubApi.get(`/repos/${repoFullName}/issues`, {
        headers,
      });
      return {
        message: "Issues fetched successfully",
        data: res.data
          .filter((i) => !i.pull_request)
          .map((i) => ({
            title: i.title,
            issueNumber: i.number,
          })),
      };
    } else if (type === "commits") {
      const res = await githubApi.get(`/repos/${repoFullName}/commits`, {
        headers,
      });
      return {
        message: "Commits fetched successfully",
        data: res.data.map((c) => ({
          sha: c.sha,
          message: c.commit.message,
        })),
      };
    } else {
      throw new Error(
        "Invalid type parameter. Must be one of: branches, pulls, issues, commits",
      );
    }
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const message = error.response.data.message || error.response.statusText;

      if (status === 404) {
        return [];
      } else if (status === 401) {
        throw new Error("Invalid or expired GitHub access token");
      } else if (status === 403) {
        throw new Error(
          "Access forbidden. Check your GitHub token permissions",
        );
      } else {
        throw new Error(`GitHub API error: ${message}`);
      }
    }
    throw error;
  }
};

const getAllRepositories = async (accessToken) => {
  const headers = {
    Authorization: `Bearer ${accessToken}`,
  };
  const reposRes = await githubApi.get("/user/repos", { headers });
  const data = reposRes.data.map((repo) => ({
    id: repo.id,
    name: repo.name,
    fullName: repo.full_name,
  }));
  return {
    message: "Repositories fetched successfully",
    data: data,
  };
};

const linkWithTask = async (taskId, githubId, type, name, details) => {
  if (!githubId || !type || !name || !details) {
    throw new Error("GitHub ID, type, name and details are required");
  }

  const collectionRef = db.collection(GITHUB_COLLECTION);

  const taskSnap = await collectionRef
    .where("taskId", "==", taskId)
    .limit(1)
    .get();

  if (!taskSnap.empty) {
    const existingDocRef = taskSnap.docs[0].ref;

    await existingDocRef.update({
      githubId,
      type,
      name,
      details,
      updatedAt: new Date(),
    });

    return {
      message: "GitHub repository link updated with task successfully",
      data: {
        id: existingDocRef.id,
        taskId,
        githubId,
      },
    };
  }

  const githubRef = collectionRef.doc();
  await githubRef.set({
    taskId,
    githubId,
    type,
    name,
    details,
    linkedAt: new Date(),
  });

  return {
    message: "GitHub repository linked with task successfully",
    data: {
      id: githubRef.id,
      taskId,
      githubId,
    },
  };
};

const updateLinkTask = async (taskId, githubId, type) => {
  const taskSnap = await db
    .collection(GITHUB_COLLECTION)
    .where("taskId", "==", taskId)
    .get();
  if (taskSnap.empty) {
    throw new Error("No existing link found for the given task");
  }
  if (!githubId || !type) {
    throw new Error("GitHub ID and type are required");
  }
  const githubDoc = taskSnap.docs[0];
  await githubDoc.ref.update({
    githubId,
    type: type,
    updatedAt: new Date(),
  });
  return {
    message: "GitHub link updated successfully",
    data: {
      id: githubDoc.id,
      taskId,
      githubId,
    },
  };
};

const getLinkedGithubByTaskId = async (taskId) => {
  const taskSnap = await db
    .collection(GITHUB_COLLECTION)
    .where("taskId", "==", taskId)
    .get();
  if (taskSnap.empty) {
    return {
      message: "No linked GitHub repository found for the given task",
      data: null,
    };
  }
  const githubDoc = taskSnap.docs[0];
  const data = {
    id: githubDoc.id,
    taskId: githubDoc.data().taskId,
    githubId: githubDoc.data().githubId,
    type: githubDoc.data().type,
    name: githubDoc.data().name,
    details: githubDoc.data().details,
  };
  return {
    message: "Linked GitHub repository fetched successfully",
    data,
  };
};

const getLinkedByCardId = async (cardId) => {
  const cardDoc = await db.collection(CARDS_COLLECTION).doc(cardId).get();

  if (!cardDoc.exists) {
    return null;
  }

  const cardData = cardDoc.data();

  const taskSnap = await db
    .collection(TASKS_COLLECTION)
    .where("cardId", "==", cardId)
    .get();

  if (taskSnap.empty) {
    return null;
  }

  const results = await Promise.all(
    taskSnap.docs.map(async (taskDoc) => {
      const githubSnap = await db
        .collection(GITHUB_COLLECTION)
        .where("taskId", "==", taskDoc.id)
        .limit(1)
        .get();

      if (githubSnap.empty) return null;

      const githubDoc = githubSnap.docs[0];

      return {
        task: {
          id: taskDoc.id,
          ...taskDoc.data(),
          card: {
            id: cardId,
            name: cardData.name,
            description: cardData.description,
            color: cardData.color,
          },
        },
        github: {
          id: githubDoc.id,
          ...githubDoc.data(),
        },
      };
    }),
  );

  return {
    message: "Linked GitHub repositories fetched successfully",
    data: results.filter(Boolean),
  };
};

module.exports = {
  getRepoGithubInfo,
  getAllRepositories,
  linkWithTask,
  updateLinkTask,
  getLinkedGithubByTaskId,
  getLinkedByCardId,
};
