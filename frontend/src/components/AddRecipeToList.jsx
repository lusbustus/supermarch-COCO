import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyLists, addRecipeToList } from "../api/shoppingLists.js";
import "../views/shoppingLists.css";

// Bouton « Ajouter les ingrédients à ma liste » affiché sur la page d'une recette
export default function AddRecipeToList({ recipeId }) {
  const [lists, setLists] = useState([]);
  const [listId, setListId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Charge mes listes pour pouvoir choisir la liste cible
  useEffect(() => {
    getMyLists()
      .then((data) => {
        setLists(data);
        if (data.length > 0) setListId(data[0].id);
      })
      .catch(() => setError("Impossible de charger tes listes"));
  }, []);

  // Copie les ingrédients de la recette dans la liste choisie
  async function handleAdd() {
    setMessage("");
    setError("");
    try {
      const result = await addRecipeToList(listId, recipeId);
      setMessage(result.message);
    } catch {
      setError("Impossible d'ajouter les ingrédients");
    }
  }

  if (lists.length === 0 && !error) {
    return (
      <p className="sl-import">
        <Link to="/shopping-lists">Crée une liste de courses</Link> pour y ajouter cette recette.
      </p>
    );
  }

  return (
    <div className="sl-import">
      <div className="sl-form">
        <select value={listId} onChange={(e) => setListId(e.target.value)}>
          {lists.map((list) => (
            <option key={list.id} value={list.id}>
              {list.name}
            </option>
          ))}
        </select>
        <button type="button" onClick={handleAdd} disabled={!listId}>
          Ajouter les ingrédients à ma liste
        </button>
      </div>
      {message && (
        <p className="sl-success">
          {message} — <Link to={`/shopping-lists/${listId}`}>voir la liste</Link>
        </p>
      )}
      {error && <p className="sl-error">{error}</p>}
    </div>
  );
}
