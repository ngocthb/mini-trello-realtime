import api from "../config/api";
import { toast } from "react-toastify";

const searchUserByEmail = async (email) => {
  try {
    const response = await api.get(`users/search`, { params: { email } });
    return response.data;
  } catch (error) {
    toast.error(error.response.data.error);
  }
};

const getUserProfile = async () => {
  try {
    const response = await api.get("users/profile");
    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.error || "Failed to get user profile");
    throw error;
  }
};

const updateUserProfile = async (data) => {
  try {
    const response = await api.put("users/profile", data);
    toast.success("Profile updated successfully");
    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.error || "Failed to update profile");
    throw error;
  }
};

export { searchUserByEmail, getUserProfile, updateUserProfile };
