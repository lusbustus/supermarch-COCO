import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyLists, createList, deleteList } from "../api/shoppingLists.js";
import "./shoppingLists.css";

export default function ShoppingLists() {
  const [lists, setLists] = useState([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  // Charge mes listes au chargement de la page
  useEffect(() => {
    getMyLists()
      .then(setLists)
      .catch(() => setError("Impossible de charger tes listes"));
  }, []);

  // Créer une liste
  async function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const list = await createList(name.trim());
      setLists([list, ...lists]);
      setName("");
    } catch {
      setError("Impossible de créer la liste");
    }
  }

  // Supprimer une liste (à remplacer par la ConfirmModal de Dev 1)
  async function handleDelete(list) {
    if (!window.confirm(`Supprimer la liste « ${list.name} » ?`)) return;
    try {
      await deleteList(list.id);
      setLists(lists.filter((l) => l.id !== list.id));
    } catch {
      setError("Impossible de supprimer la liste");
    }
  }

  return (
    <div className="sl-page">
      <h1>Mes listes de courses</h1>

      {error && <p className="sl-error">{error}</p>}

      <form className="sl-form" onSubmit={handleCreate}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nom de la nouvelle liste"
        />
        <button type="submit">Créer</button>
      </form>

      {lists.length === 0 ? (
        <p>Tu n'as pas encore de liste.</p>
      ) : (
        <ul className="sl-list">
          {lists.map((list) => (
            <li key={list.id}>
              <Link to={`/shopping-lists/${list.id}`}>{list.name}</Link>
              <button className="sl-danger" onClick={() => handleDelete(list)}>
                Supprimer
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
