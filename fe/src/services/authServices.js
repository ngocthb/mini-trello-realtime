import api from "../config/api";
import { toast } from "react-toastify";

export const getCode = async (email) => {
  try {
    const response = await api.post("auth/signup", { email });
    toast.success(response.message || "Verification code sent to your email.");
    return response;
  } catch (error) {
    toast.error(error.response.data.error);
  }
};

export const getToken = async (email, verificationCode) => {
  try {
    const response = await api.post("auth/signin", { email, verificationCode });
    if (response.accessToken) {
      localStorage.setItem("token", response.accessToken);
    }
    toast.success(response.message || "Login successful.");
    return response.accessToken;
  } catch (error) {
    toast.error(error.response.data.error);
  }
};

export const getProfile = async () => {
  try {
    const response = await api.get("users/profile");
    return response.data;
  } catch (error) {
    toast.error("Không thể lấy thông tin người dùng.");
  }
};
