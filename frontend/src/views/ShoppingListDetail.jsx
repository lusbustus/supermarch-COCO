import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getList, updateItem } from "../api/shoppingLists.js";
import "./shoppingLists.css";

export default function ShoppingListDetail() {
  const { id } = useParams();
  const [list, setList] = useState(null);
  const [error, setError] = useState("");

  // Charge la liste et ses articles au chargement de la page
  useEffect(() => {
    getList(id)
      .then(setList)
      .catch(() => setError("Liste introuvable"));
  }, [id]);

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

  if (error && !list) return <div className="sl-page"><p className="sl-error">{error}</p></div>;
  if (!list) return <div className="sl-page"><p>Chargement…</p></div>;

  return (
    <div className="sl-page">
      <Link to="/shopping-lists">← Mes listes</Link>
      <h1>{list.name}</h1>

      {error && <p className="sl-error">{error}</p>}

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
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
