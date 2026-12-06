import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SearchBar from "../components/SearchBar.jsx";
import Pagination from "../components/Pagination.jsx";
import { matchesSearch } from "../utils/search.js";
import { paginate } from "../utils/pagination.js";
import { getRecipes, errorMessage } from "../api/recipes.js";
import { useAuth } from "../context/AuthContext.jsx";
import AdminRecipeStats from "./AdminRecipeStats.jsx";
import "./recipes.css";

const PER_PAGE = 6;

const TABS = [
  { scope: "", label: "Toutes" },
  { scope: "public", label: "Recettes publiques" },
  { scope: "mine", label: "Mes recettes" },
];

export default function RecipeList() {
  // Le rôle sert seulement à adapter l'affichage : le serveur revérifie les droits à chaque requête
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [scope, setScope] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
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
    setPage(1);
    setScope(newScope);
  }

  function changeSearch(value) {
    setSearch(value);
    setPage(1);
  }

  // Recherche par nom de recette ou par ingrédient
  const visible = recipes.filter((recipe) =>
    matchesSearch(search, [recipe.title, ...recipe.ingredients.map((ingredient) => ingredient.name)]),
  );
  const { pageItems, page: currentPage, totalPages } = paginate(visible, page, PER_PAGE);

  return (
    <div className="recipes-page">
      <div className="recipes-header">
        <h1>Recettes</h1>
        <Link to="/recipes/new" className="btn">+ Nouvelle recette</Link>
      </div>

      {isAdmin && <AdminRecipeStats />}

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

      <SearchBar value={search} onChange={changeSearch} placeholder="Rechercher une recette ou un ingrédient…" />

      {loading && <p>Chargement…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && visible.length === 0 && <p>Aucune recette trouvée.</p>}

      <ul className="recipes-grid">
        {pageItems.map((recipe) => (
          <li key={recipe.id} className="recipe-card">
            <Link to={`/recipes/${recipe.id}`}>
              <span className={`badge ${recipe.isPublic ? "badge-public" : "badge-private"}`}>
                {recipe.isPublic ? "Public" : "Privé"}
              </span>
              {isAdmin && recipe.userId !== user.id && (
                <span className="badge badge-moderation"> Modération</span>
              )}
              <h3>{recipe.title}</h3>
              <p className="recipe-meta">
                par {recipe.author?.username ?? "inconnu"} · {recipe.ingredients.length} ingrédient(s)
              </p>
            </Link>
          </li>
        ))}
      </ul>

      <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} />
    </div>
  );
}
