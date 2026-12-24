import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export const guestApi = axios.create({
  baseURL: "/api/guest",
  withCredentials: false,
  headers: { "Content-Type": "application/json" },
});

export function getErrorMessage(error) {
  return error.response?.data?.error || error.message || "Something went wrong. Please try again.";
}

export default api;
