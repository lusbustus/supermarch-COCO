import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyLists } from "../api/shoppingLists.js";
import "./shoppingLists.css";

export default function ShoppingLists() {
  const [lists, setLists] = useState([]);
  const [error, setError] = useState("");

  // Charge mes listes au chargement de la page
  useEffect(() => {
    getMyLists()
      .then(setLists)
      .catch(() => setError("Impossible de charger tes listes"));
  }, []);

  return (
    <div className="sl-page">
      <h1>Mes listes de courses</h1>

      {error && <p className="sl-error">{error}</p>}

      {lists.length === 0 ? (
        <p>Tu n'as pas encore de liste.</p>
      ) : (
        <ul className="sl-list">
          {lists.map((list) => (
            <li key={list.id}>
              <Link to={`/shopping-lists/${list.id}`}>{list.name}</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
