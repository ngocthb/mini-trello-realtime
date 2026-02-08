import api from "../config/api";
import { toast } from "react-toastify";

export const createCard = async (boardId, data) => {
  try {
    const response = await api.post("cards", { boardId, ...data });
    toast.success(response.message || "Card created successfully.");
    return response.data;
  } catch (error) {
    toast.error(error.response.data.error || "Failed to create card.");
  }
};

export const updateCard = async (cardId, data) => {
  try {
    const response = await api.put(`cards/${cardId}`, data);
    toast.success(response.message || "Card updated successfully.");
    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.error || "Failed to update card.");
    throw error;
  }
};

export const deleteCard = async (cardId) => {
  try {
    const response = await api.delete(`cards/${cardId}`);
    toast.success(response.message || "Card deleted successfully.");
    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.error || "Failed to delete card.");
    throw error;
  }
};

export const moveCard = async (boardId, cardId, newPosition) => {
  try {
    const response = await api.put(`cards/move`, {
      boardId,
      newPosition,
      cardId,
    });
    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.error || "Failed to move card.");
    throw error;
  }
};

export const getCardDetail = async (cardId) => {
  try {
    const response = await api.get(`cards/${cardId}/details`);
    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.error || "Failed to get card detail.");
    throw error;
  }
};
