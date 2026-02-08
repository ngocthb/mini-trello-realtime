import api from "../config/api";
import { toast } from "react-toastify";

export const getAllRepo = async () => {
  try {
    const response = await api.get("/repositories/all-repositories");
    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.error || "Failed to fetch repositories.");
    throw error;
  }
};

export const getDetailRep = async (owner, repo, type) => {
  try {
    const response = await api.get(
      `/repositories/${owner}/${repo}/${type}/github-info`,
    );
    return response.data;
  } catch (error) {
    toast.error(
      error.response?.data?.error || "Failed to fetch repository details.",
    );
    throw error;
  }
};

export const linkRepository = async (taskId, githubId, type, name, details) => {
  try {
    const response = await api.post("/repositories", {
      taskId,
      githubId,
      type,
      name,
      details,
    });

    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.error || "Failed to link repository.");
    throw error;
  }
};

export const getLinkRepo = async (taskId) => {
  try {
    const response = await api.get(`/repositories/${taskId}`);
    return response.data;
  } catch (error) {
    toast.error(
      error.response?.data?.error || "Failed to fetch linked repository.",
    );
    throw error;
  }
};

export const getLinkedReposByCardIds = async (cardIds) => {
  try {
    const response = await api.post("/repositories/linked-by-cards", {
      cardIds,
    });
    return response.data;
  } catch (error) {
    toast.error(
      error.response?.data?.error ||
        "Failed to fetch linked repositories by card IDs.",
    );
    throw error;
  }
};
