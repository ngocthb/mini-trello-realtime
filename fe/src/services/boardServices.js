import api from "../config/api";
import { toast } from "react-toastify";

export const getBoards = async () => {
  try {
    const response = await api.get("boards");
    return response.data;
  } catch (error) {
    toast.error(error.response.data.error);
  }
};

export const updateBoard = async (boardId, data) => {
  try {
    const response = await api.put(`boards/${boardId}`, data);
    toast.success(response.message || "Board updated successfully.");
    return response.data;
  } catch (error) {
    toast.error(error.response.data.error);
  }
};

export const favoriteBoard = async (boardId, data) => {
  try {
    const response = await api.put(`boards/${boardId}`, data);

    return response.data;
  } catch (error) {
    toast.error(error.response.data.error);
  }
};

export const createBoard = async (data) => {
  try {
    const response = await api.post("boards", data);
    toast.success(response.message || "Board created successfully.");
    return response.data;
  } catch (error) {
    toast.error(error.response.data.error);
  }
};

export const deleteBoard = async (boardId) => {
  try {
    const response = await api.delete(`boards/${boardId}`);
    toast.success(response.message || "Board deleted successfully.");
    return response.data;
  } catch (error) {
    toast.error(error.response.data.error);
  }
};

export const getBoardDetails = async (boardId) => {
  try {
    const response = await api.get(`boards/${boardId}`);
    return response.data;
  } catch (error) {
    toast.error(error.response.data.error);
  }
};
