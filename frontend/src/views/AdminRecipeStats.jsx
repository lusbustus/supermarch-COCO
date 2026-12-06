import { useEffect, useState } from "react";
import { getRecipeStats, errorMessage } from "../api/recipes.js";

// Panneau de supervision affiché uniquement aux admins (les données viennent de /api/recipes/stats,
// qui renvoie 403 à un utilisateur normal)
export default function AdminRecipeStats() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getRecipeStats()
      .then((data) => { if (!cancelled) setStats(data); })
      .catch((err) => { if (!cancelled) setError(errorMessage(err)); });
    return () => { cancelled = true; };
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return null;

  return (
    <section className="admin-stats">
      <h2>Supervision (admin)</h2>
      <p>
        <strong>{stats.total}</strong> recette(s) au total · <strong>{stats.public}</strong> publique(s) ·{" "}
        <strong>{stats.private}</strong> privée(s)
      </p>
      <table>
        <thead>
          <tr><th>Utilisateur</th><th>Recettes</th><th>Publiques</th></tr>
        </thead>
        <tbody>
          {stats.byAuthor.map((row) => (
            <tr key={row.username}>
              <td>{row.username}</td><td>{row.total}</td><td>{row.public}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
