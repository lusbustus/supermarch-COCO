// Met en minuscules et retire les accents : "Crêpe" et "crepe" donnent le même résultat
function normalize(text) {
  return String(text ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

// true si la recherche apparaît dans au moins un des champs donnés (ou si la recherche est vide)
export function matchesSearch(query, fields) {
  const needle = normalize(query).trim();
  if (!needle) return true;
  return fields.some((field) => normalize(field).includes(needle));
}
