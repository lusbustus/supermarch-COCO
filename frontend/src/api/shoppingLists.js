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
export const createList = (name) => api.post("/shopping-lists", { name }).then((r) => r.data);
export const deleteList = (id) => api.delete(`/shopping-lists/${id}`);
export const getList = (id) => api.get(`/shopping-lists/${id}`).then((r) => r.data);

// ----- Articles -----

export const updateItem = (itemId, changes) =>
  api.patch(`/shopping-lists/items/${itemId}`, changes).then((r) => r.data);
