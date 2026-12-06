import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createRecipe, updateRecipe, getRecipe, getIngredients, errorMessage } from "../api/recipes.js";
import "./recipes.css";

const EMPTY_LINE = { ingredientId: "", quantity: "" };

// Formulaire de création (/recipes/new) et de modification (/recipes/:id/edit)
export default function RecipeForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [catalog, setCatalog] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [instructions, setInstructions] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [lines, setLines] = useState([{ ...EMPTY_LINE }]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Charge le catalogue d'ingrédients, et la recette si on est en modification
  useEffect(() => {
    let cancelled = false;
    Promise.all([getIngredients(), isEdit ? getRecipe(id) : null])
      .then(([ingredients, recipe]) => {
        if (cancelled) return;
        setCatalog(ingredients);
        if (recipe) {
          if (!recipe.canEdit) {
            setError("Tu ne peux modifier que tes propres recettes");
            return;
          }
          setTitle(recipe.title);
          setDescription(recipe.description ?? "");
          setInstructions(recipe.instructions);
          setIsPublic(recipe.isPublic);
          setLines(recipe.ingredients.map((ingredient) => ({
            ingredientId: ingredient.id,
            quantity: String(ingredient.RecipeIngredient.quantity),
          })));
        }
      })
      .catch((err) => { if (!cancelled) setError(errorMessage(err)); });
    return () => { cancelled = true; };
  }, [id, isEdit]);

  function updateLine(index, field, value) {
    setLines((current) => current.map((line, i) => (i === index ? { ...line, [field]: value } : line)));
  }

  function removeLine(index) {
    setLines((current) => current.filter((_, i) => i !== index));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const ingredients = lines
      .filter((line) => line.ingredientId)
      .map((line) => ({ ingredientId: line.ingredientId, quantity: Number(line.quantity) }));
    if (ingredients.length === 0) return setError("Ajoute au moins un ingrédient");
    if (ingredients.some((line) => !(line.quantity > 0))) return setError("Chaque quantité doit être positive");

    // Pas de userId envoyé : c'est le serveur qui le déduit du token
    const payload = { title, description, instructions, isPublic, ingredients };

    setSaving(true);
    try {
      const saved = isEdit ? await updateRecipe(id, payload) : await createRecipe(payload);
      navigate(`/recipes/${saved.id}`);
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  // Un ingrédient déjà choisi sur une ligne n'est plus proposé sur les autres
  const chosen = lines.map((line) => line.ingredientId);

  return (
    <div className="recipes-page">
      <Link to={isEdit ? `/recipes/${id}` : "/recipes"}>← Retour</Link>
      <h1>{isEdit ? "Modifier la recette" : "Nouvelle recette"}</h1>

      <form className="recipe-form" onSubmit={handleSubmit}>
        <label>
          Titre
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} required />
        </label>

        <label>
          Description (optionnelle)
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} rows={2} />
        </label>

        <fieldset>
          <legend>Ingrédients</legend>
          {lines.map((line, index) => (
            <div key={index} className="ingredient-row">
              <select
                value={line.ingredientId}
                onChange={(e) => updateLine(index, "ingredientId", e.target.value)}
                aria-label="Ingrédient"
              >
                <option value="">— Choisir un ingrédient —</option>
                {catalog
                  .filter((ingredient) => ingredient.id === line.ingredientId || !chosen.includes(ingredient.id))
                  .map((ingredient) => (
                    <option key={ingredient.id} value={ingredient.id}>
                      {ingredient.name} ({ingredient.unit})
                    </option>
                  ))}
              </select>
              <input
                type="number"
                min="0.01"
                step="any"
                placeholder="Quantité"
                value={line.quantity}
                onChange={(e) => updateLine(index, "quantity", e.target.value)}
                aria-label="Quantité"
              />
              {lines.length > 1 && (
                <button type="button" className="btn btn-secondary" onClick={() => removeLine(index)} aria-label="Retirer">
                  ×
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setLines((current) => [...current, { ...EMPTY_LINE }])}
          >
            + Ajouter un ingrédient
          </button>
        </fieldset>

        <label>
          Instructions
          <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} maxLength={10000} rows={8} required />
        </label>

        <label className="checkbox">
          <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
          Rendre publique (visible par tous les utilisateurs)
        </label>

        {error && <p className="error">{error}</p>}

        <div className="recipe-actions">
          <button type="submit" className="btn" disabled={saving}>
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </form>
    </div>
  );
}
