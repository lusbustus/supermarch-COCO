import axios from "axios";

// Client axios qui envoie le token de l'utilisateur connecté à chaque requête
const api = axios.create({ baseURL: "http://localhost:3000/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ----- Listes -----

export const getMyLists = () => api.get("/shopping-lists").then((r) => r.data);
