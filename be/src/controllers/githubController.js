const githubService = require("../services/githubService");

const getGithubInfo = async (req, res) => {
  const { owner, repo } = req.params;
  const repoFullName = `${owner}/${repo}`;
  const { type } = req.params;
  const typeOptions = ["all", "branches", "pulls", "issues", "commits"];
  if (!typeOptions.includes(type)) {
    return res.status(400).json({ error: "Invalid type parameter" });
  }

  const githubAccessToken = req.githubAccessToken;

  const data = await githubService.getRepoGithubInfo(
    repoFullName,
    githubAccessToken,
    type,
  );

  res.status(200).json({
    repoFullName,
    ...data,
  });
};

const getAllRepo = async (req, res) => {
  const githubAccessToken = req.githubAccessToken;
  const data = await githubService.getAllRepositories(githubAccessToken);
  res.status(200).json(data);
};

const linkWithTask = async (req, res) => {
  const { taskId, githubId, type, name, details } = req.body;
  try {
    const data = await githubService.linkWithTask(
      taskId,
      githubId,
      type,
      name,
      details,
    );
    res.status(200).json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const updateLinkTask = async (req, res) => {
  const { taskId, githubId, type, name, details } = req.body;
  try {
    const data = await githubService.updateLinkTask(
      taskId,
      githubId,
      type,
      name,
      details,
    );
    res.status(200).json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getLinkTaskByTaskId = async (req, res) => {
  const { taskId } = req.params;
  try {
    const data = await githubService.getLinkedGithubByTaskId(taskId);

    res.status(200).json(data);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getLinkTaskByCardId = async (req, res) => {
  const { cardId } = req.params;
  try {
    const data = await githubService.getLinkedByCardId(cardId);
    if (!data) {
      return res
        .status(404)
        .json({
          message: "No linked GitHub repository found for the given card",
        });
    }
    res.status(200).json({ data });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  getGithubInfo,
  getAllRepo,
  linkWithTask,
  updateLinkTask,
  getLinkTaskByTaskId,
  getLinkTaskByCardId,
};
