import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyLists, createList, deleteList } from "../api/shoppingLists.js";
import ConfirmModal from "../components/ConfirmModal.jsx";
import "./shoppingLists.css";

export default function ShoppingLists() {
  const [lists, setLists] = useState([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [listToDelete, setListToDelete] = useState(null);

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

  // Supprimer la liste choisie, une fois confirmé dans la modale
  async function handleDelete() {
    try {
      await deleteList(listToDelete.id);
      setLists(lists.filter((l) => l.id !== listToDelete.id));
    } catch {
      setError("Impossible de supprimer la liste");
    }
    setListToDelete(null);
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
              <button className="sl-danger" onClick={() => setListToDelete(list)}>
                Supprimer
              </button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmModal
        open={listToDelete !== null}
        message={`Supprimer la liste « ${listToDelete?.name} » ?`}
        onConfirm={handleDelete}
        onCancel={() => setListToDelete(null)}
      />
    </div>
  );
}
