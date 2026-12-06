import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getRecipe, deleteRecipe, errorMessage } from "../api/recipes.js";
import AddRecipeToList from "../components/AddRecipeToList.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import "./recipes.css";

export default function RecipeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getRecipe(id)
      .then((data) => { if (!cancelled) setRecipe(data); })
      .catch((err) => { if (!cancelled) setError(errorMessage(err)); });
    return () => { cancelled = true; };
  }, [id]);

  async function handleDelete() {
    setConfirmOpen(false);
    try {
      await deleteRecipe(recipe.id);
      navigate("/recipes");
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  if (error) {
    return (
      <div className="recipes-page">
        <p className="error">{error}</p>
        <Link to="/recipes">← Retour aux recettes</Link>
      </div>
    );
  }
  if (!recipe) return <div className="recipes-page"><p>Chargement…</p></div>;

  return (
    <div className="recipes-page">
      <Link to="/recipes">← Retour aux recettes</Link>

      <h1>{recipe.title}</h1>
      <p className="recipe-meta">
        <span className={`badge ${recipe.isPublic ? "badge-public" : "badge-private"}`}>
          {recipe.isPublic ? "Public" : "Privé"}
        </span>{" "}
        par {recipe.author?.username ?? "inconnu"}
      </p>
      {recipe.description && <p>{recipe.description}</p>}

      <h2>Ingrédients</h2>
      <ul>
        {recipe.ingredients.map((ingredient) => (
          <li key={ingredient.id}>
            {ingredient.RecipeIngredient.quantity} {ingredient.unit} — {ingredient.name}
          </li>
        ))}
      </ul>

      <AddRecipeToList recipeId={recipe.id} />

      <h2>Préparation</h2>
      {/* Affiché comme du texte : React échappe le contenu, pas de risque d'injection de HTML (XSS) */}
      <p className="recipe-instructions">{recipe.instructions}</p>

      {/* Les boutons ne s'affichent que si l'API dit que j'ai le droit ;
          même si quelqu'un les fait apparaître, le serveur refusera (403) */}
      {recipe.canEdit && user?.role === "ADMIN" && recipe.userId !== user.id && (
        <p className="recipe-meta">
          <span className="badge badge-moderation">Modération</span> Tu agis en tant qu'admin sur la recette de{" "}
          {recipe.author?.username ?? "quelqu'un d'autre"}.
        </p>
      )}
      {recipe.canEdit && (
        <div className="recipe-actions">
          <Link to={`/recipes/${recipe.id}/edit`} className="btn btn-secondary">Modifier</Link>
          <button type="button" className="btn btn-danger" onClick={() => setConfirmOpen(true)}>Supprimer</button>
        </div>
      )}

      <ConfirmModal
        open={confirmOpen}
        message={`Supprimer la recette « ${recipe.title} » ? Cette action est définitive.`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
