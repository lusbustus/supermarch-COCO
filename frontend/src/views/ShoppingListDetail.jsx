import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getList, renameList, addItem, updateItem, deleteItem, getIngredients,
} from "../api/shoppingLists.js";
import "./shoppingLists.css";

export default function ShoppingListDetail() {
  const { id } = useParams();
  const [list, setList] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [ingredientId, setIngredientId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [newName, setNewName] = useState("");
  const [error, setError] = useState("");

  // Recharge la liste et ses articles depuis le serveur
  const loadList = useCallback(() => {
    return getList(id)
      .then((data) => {
        setList(data);
        setNewName(data.name);
      })
      .catch(() => setError("Liste introuvable"));
  }, [id]);

  // Charge la liste et le catalogue d'ingrédients au chargement de la page
  useEffect(() => {
    loadList();
    getIngredients().then(setIngredients).catch(() => {});
  }, [loadList]);

  // Renommer la liste
  async function handleRename(e) {
    e.preventDefault();
    if (!newName.trim() || newName.trim() === list.name) return;
    try {
      await renameList(id, newName.trim());
      setList({ ...list, name: newName.trim() });
    } catch {
      setError("Impossible de renommer la liste");
    }
  }

  // Ajouter un ingrédient à la liste
  async function handleAdd(e) {
    e.preventDefault();
    if (!ingredientId) return;
    try {
      await addItem(id, ingredientId, Number(quantity));
      setIngredientId("");
      setQuantity(1);
      loadList();
    } catch {
      setError("Impossible d'ajouter l'ingrédient");
    }
  }

  // Cocher / décocher un article
  async function handleToggle(item) {
    try {
      await updateItem(item.id, { checked: !item.checked });
      setList({
        ...list,
        items: list.items.map((i) => (i.id === item.id ? { ...i, checked: !i.checked } : i)),
      });
    } catch {
      setError("Impossible de modifier l'article");
    }
  }

  // Retirer un article de la liste
  async function handleRemove(item) {
    try {
      await deleteItem(item.id);
      setList({ ...list, items: list.items.filter((i) => i.id !== item.id) });
    } catch {
      setError("Impossible de retirer l'article");
    }
  }

  if (error && !list) return <div className="sl-page"><p className="sl-error">{error}</p></div>;
  if (!list) return <div className="sl-page"><p>Chargement…</p></div>;

  return (
    <div className="sl-page">
      <Link to="/shopping-lists">← Mes listes</Link>

      <form className="sl-form" onSubmit={handleRename}>
        <input className="sl-title" value={newName} onChange={(e) => setNewName(e.target.value)} />
        <button type="submit">Renommer</button>
      </form>

      {error && <p className="sl-error">{error}</p>}

      <form className="sl-form" onSubmit={handleAdd}>
        <select value={ingredientId} onChange={(e) => setIngredientId(e.target.value)}>
          <option value="">Choisir un ingrédient</option>
          {ingredients.map((ing) => (
            <option key={ing.id} value={ing.id}>
              {ing.name} ({ing.unit})
            </option>
          ))}
        </select>
        <input
          type="number"
          min="0.1"
          step="any"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />
        <button type="submit">Ajouter</button>
      </form>

      {list.items.length === 0 ? (
        <p>La liste est vide.</p>
      ) : (
        <ul className="sl-list">
          {list.items.map((item) => (
            <li key={item.id} className={item.checked ? "sl-checked" : ""}>
              <label>
                <input type="checkbox" checked={item.checked} onChange={() => handleToggle(item)} />
                {item.Ingredient.name} — {item.quantity} {item.Ingredient.unit}
              </label>
              <button className="sl-danger" onClick={() => handleRemove(item)}>
                Retirer
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
