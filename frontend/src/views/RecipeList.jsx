import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SearchBar from "../components/SearchBar.jsx";
import { matchesSearch } from "../utils/search.js";
import { getRecipes, errorMessage } from "../api/recipes.js";
import "./recipes.css";

const TABS = [
  { scope: "", label: "Toutes" },
  { scope: "public", label: "Recettes publiques" },
  { scope: "mine", label: "Mes recettes" },
];

export default function RecipeList() {
  const [scope, setScope] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Recharge la liste à chaque changement d'onglet (le filtrage par droits est fait par l'API)
  useEffect(() => {
    let cancelled = false;
    getRecipes(scope)
      .then((data) => { if (!cancelled) setRecipes(data); })
      .catch((err) => { if (!cancelled) setError(errorMessage(err)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [scope]);

  function changeTab(newScope) {
    if (newScope === scope) return;
    setLoading(true);
    setError("");
    setScope(newScope);
  }

  // Recherche par nom de recette ou par ingrédient
  const visible = recipes.filter((recipe) =>
    matchesSearch(search, [recipe.title, ...recipe.ingredients.map((ingredient) => ingredient.name)]),
  );

  return (
    <div className="recipes-page">
      <div className="recipes-header">
        <h1>Recettes</h1>
        <Link to="/recipes/new" className="btn">+ Nouvelle recette</Link>
      </div>

      <div className="recipes-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.scope}
            type="button"
            className={scope === tab.scope ? "active" : ""}
            onClick={() => changeTab(tab.scope)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="Rechercher une recette ou un ingrédient…" />

      {loading && <p>Chargement…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && visible.length === 0 && <p>Aucune recette trouvée.</p>}

      <ul className="recipes-grid">
        {visible.map((recipe) => (
          <li key={recipe.id} className="recipe-card">
            <Link to={`/recipes/${recipe.id}`}>
              <span className={`badge ${recipe.isPublic ? "badge-public" : "badge-private"}`}>
                {recipe.isPublic ? "Public" : "Privé"}
              </span>
              <h3>{recipe.title}</h3>
              <p className="recipe-meta">
                par {recipe.author?.username ?? "inconnu"} · {recipe.ingredients.length} ingrédient(s)
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
