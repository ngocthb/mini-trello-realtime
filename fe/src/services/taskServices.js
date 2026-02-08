import api from "../config/api";
import { toast } from "react-toastify";

export const getTasksByCardId = async (cardId) => {
  try {
    const response = await api.get(`tasks/${cardId}`);
    return response.data;
  } catch (error) {
    toast.error(error.response.data.error);
  }
};

export const createTask = async (taskData, cardId) => {
  try {
    const response = await api.post(`tasks`, { ...taskData, cardId });
    toast.success(response.message);
    return response.data;
  } catch (error) {
    toast.error(error.response.data.error);
  }
};

export const updateTask = async (taskId, data) => {
  try {
    const response = await api.put(`/tasks/update-status`, {
      taskId,
      ...data,
    });
    toast.success(response.message || "Task updated successfully.");
    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.error || "Failed to update task.");
    throw error;
  }
};

export const deleteTask = async (taskId) => {
  try {
    console.log(taskId);
    const response = await api.delete(`tasks/${taskId}`);

    toast.success(response.message || "Task deleted successfully.");
    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.error || "Failed to delete task.");
    throw error;
  }
};

export const moveTask = async (cardId, taskId, newPosition) => {
  try {
    const response = await api.put(`tasks/move`, {
      cardId,
      newPosition,
      taskId,
    });

    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.error || "Failed to move task.");
    throw error;
  }
};

export const addMemberToTask = async (taskId, memberIds) => {
  try {
    const response = await api.post(`/tasks/add-members`, {
      memberIds,
      taskId,
    });
    toast.success(response.message || "Member added to task successfully.");
    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.error || "Failed to add member to task.");
    throw error;
  }
};
