import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:4000",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const householdId = localStorage.getItem("householdId");

    if (householdId) {
      config.headers["x-household-id"] = householdId;
    }
  }

  return config;
});

export default api;