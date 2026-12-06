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
export const renameList = (id, name) => api.put(`/shopping-lists/${id}`, { name }).then((r) => r.data);
export const getList = (id) => api.get(`/shopping-lists/${id}`).then((r) => r.data);

// ----- Articles -----

export const updateItem = (itemId, changes) =>
  api.patch(`/shopping-lists/items/${itemId}`, changes).then((r) => r.data);
export const addItem = (listId, ingredientId, quantity) =>
  api.post(`/shopping-lists/${listId}/items`, { ingredientId, quantity }).then((r) => r.data);
export const deleteItem = (itemId) => api.delete(`/shopping-lists/items/${itemId}`);

// ----- Catalogue d'ingrédients (route de Dev 1) -----

export const getIngredients = () => api.get("/ingredients").then((r) => r.data);

// ----- Import depuis une recette -----

export const addRecipeToList = (listId, recipeId) =>
  api.post(`/shopping-lists/${listId}/add-recipe/${recipeId}`).then((r) => r.data);
