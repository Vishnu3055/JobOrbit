
import axios from "axios";

const API_URL = `${
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
}/auth`;

export const registerUser = async (userData) => {
  const response = await axios.post(
    `${API_URL}/register`,
    userData
  );

  return response.data;
};

export const loginUser = async (userData) => {
  const response = await axios.post(
    `${API_URL}/login`,
    userData,
    {
      withCredentials: true,
    }
  );

  return response.data;
};

export const refreshAccessToken = async () => {
  const response = await axios.post(
    `${API_URL}/refresh`,
    {},
    {
      withCredentials: true,
    }
  );

  return response.data;
};

export const logoutUser = async () => {
  const response = await axios.post(
    `${API_URL}/logout`,
    {},
    {
      withCredentials: true,
    }
  );

  return response.data;
};
