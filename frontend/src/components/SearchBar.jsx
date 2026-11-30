import "./SearchBar.css";

// Composant générique : barre de recherche contrôlée, réutilisable sur n'importe quelle liste
// (recettes, ingrédients, listes de courses...). Le parent garde la valeur dans son state
// et filtre lui-même ses données, par exemple avec matchesSearch() de utils/search.js.
export default function SearchBar({ value, onChange, placeholder = "Rechercher…", label = "Rechercher" }) {
  return (
    <div className="search-bar">
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button type="button" className="search-bar-clear" onClick={() => onChange("")} aria-label="Effacer la recherche">
          ×
        </button>
      )}
    </div>
  );
}
