const express = require("express");
const router = express.Router();
const githubController = require("../controllers/githubController");
const { getGithubAccessToken } = require("../middlewares/authMiddleware");

router.get(
  "/:owner/:repo/:type/github-info",
  getGithubAccessToken,
  githubController.getGithubInfo,
);

router.get(
  "/all-repositories",
  getGithubAccessToken,
  githubController.getAllRepo,
);

router.post("/", getGithubAccessToken, githubController.linkWithTask);

router.put("/", getGithubAccessToken, githubController.updateLinkTask);

router.get(
  "/:taskId",
  getGithubAccessToken,
  githubController.getLinkTaskByTaskId,
);
router.get(
  "/card/:cardId",
  getGithubAccessToken,
  githubController.getLinkTaskByCardId,
);

module.exports = router;
