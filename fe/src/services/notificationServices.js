import api from "../config/api";
import { toast } from "react-toastify";

export const readNotification = async (notificationId) => {
  try {
    const response = await api.put(`/notifications/${notificationId}`);
    return response.data;
  } catch (error) {
    console.error("Error marking notification as read:", error);
    toast.error("Failed to mark notification as read");
    throw error;
  }
};
