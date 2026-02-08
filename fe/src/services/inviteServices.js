import api from "../config/api";
import { toast } from "react-toastify";

export const sendInvite = async ({ boardId, memberIds }) => {
  try {
    const response = await api.post(`invites`, { boardId, memberIds });
    toast.success(response.message || "Invitations sent successfully.");
    return response;
  } catch (error) {
    toast.error(error.response.data.error || "Failed to send invitations.");
  }
};

export const acceptInvite = async (token) => {
  try {
    const response = await api.get(`invites/accept?token=${token}`);
    toast.success(response.message || "Invitation accepted successfully.");
    return response;
  } catch (error) {
    toast.error(error.response?.data?.error || "Failed to accept invitation.");
    throw error;
  }
};

export const getMyInvites = async () => {
  try {
    const response = await api.get("invites");
    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.error || "Failed to get invitations");
    throw error;
  }
};

export const getSentInvites = async () => {
  try {
    const response = await api.get("invites/sent");
    return response.data;
  } catch (error) {
    toast.error(
      error.response?.data?.error || "Failed to get sent invitations",
    );
    throw error;
  }
};

export const acceptInviteById = async (inviteId) => {
  try {
    const response = await api.put(`invites/${inviteId}`, {
      status: "accepted",
    });
    toast.success(response.message || "Invitation accepted successfully");
    return response;
  } catch (error) {
    toast.error(error.response?.data?.error || "Failed to accept invitation");
    throw error;
  }
};

export const rejectInvite = async (inviteId) => {
  try {
    const response = await api.put(`invites/${inviteId}`, {
      status: "rejected",
    });
    toast.success(response.message || "Invitation rejected successfully");
    return response;
  } catch (error) {
    toast.error(error.response?.data?.error || "Failed to reject invitation");
    throw error;
  }
};
