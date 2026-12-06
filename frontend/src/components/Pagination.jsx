import "./Pagination.css";

// Composant générique : pagination réutilisable sous n'importe quelle liste.
// Le parent garde la page courante dans son state et découpe ses données,
// par exemple avec paginate() de utils/pagination.js.
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        ← Précédent
      </button>
      {pages.map((number) => (
        <button
          key={number}
          type="button"
          className={number === page ? "active" : ""}
          aria-current={number === page ? "page" : undefined}
          onClick={() => onChange(number)}
        >
          {number}
        </button>
      ))}
      <button type="button" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        Suivant →
      </button>
    </nav>
  );
}
