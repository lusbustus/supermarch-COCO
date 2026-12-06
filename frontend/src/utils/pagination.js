// Découpe une liste en pages. Si la page demandée n'existe plus (ex : après une recherche),
// on revient sur la dernière page disponible.
export function paginate(items, page, perPage) {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * perPage;
  return { pageItems: items.slice(start, start + perPage), page: current, totalPages };
}
