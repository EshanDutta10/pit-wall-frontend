import axios from "axios";

const api = axios.create({
  baseURL: "https://pit-wall-backend.onrender.com/api",
});

export default api;
