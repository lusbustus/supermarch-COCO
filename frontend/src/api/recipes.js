import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3000/api",
});

// Ajoute le token JWT de l'utilisateur connecté à chaque requête
// (à aligner avec l'endroit où l'AuthContext stocke le token)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function getRecipes(scope) {
  return api.get("/recipes", { params: scope ? { scope } : {} }).then((res) => res.data);
}

export function getRecipe(id) {
  return api.get(`/recipes/${id}`).then((res) => res.data);
}

export function createRecipe(recipe) {
  return api.post("/recipes", recipe).then((res) => res.data);
}

export function updateRecipe(id, recipe) {
  return api.put(`/recipes/${id}`, recipe).then((res) => res.data);
}

export function deleteRecipe(id) {
  return api.delete(`/recipes/${id}`);
}

export function getRecipeStats() {
  return api.get("/recipes/stats").then((res) => res.data);
}

export function getIngredients() {
  return api.get("/ingredients").then((res) => res.data);
}

// Récupère le message d'erreur renvoyé par l'API (ou un message générique)
export function errorMessage(error) {
  return error.response?.data?.message ?? "Une erreur est survenue";
}
