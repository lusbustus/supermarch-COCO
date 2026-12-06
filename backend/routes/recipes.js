import express from "express";
import { Op } from "sequelize";
import connection from "../models/db.js";
import Recipe from "../models/recipe.js";
import RecipeIngredient from "../models/recipeIngredient.js";
import Ingredient from "../models/ingredient.js";
import User from "../models/user.js";

const router = express.Router();

// On n'envoie jamais le mot de passe (même hashé) de l'auteur : seulement id + username
const AUTHOR = { model: User, as: "author", attributes: ["id", "username"] };
const INGREDIENTS = {
  model: Ingredient,
  as: "ingredients",
  attributes: ["id", "name", "unit"],
  through: { attributes: ["quantity"] },
};

function isAdmin(user) {
  return user.role === "ADMIN";
}

// Qui peut voir une recette : tout le monde si elle est publique, sinon son auteur ou un admin
function canSee(recipe, user) {
  return recipe.isPublic || recipe.userId === user.id || isAdmin(user);
}

// Qui peut modifier / supprimer : uniquement son auteur, ou un admin (modération)
function canEdit(recipe, user) {
  return recipe.userId === user.id || isAdmin(user);
}

// Ajoute "canEdit" à la réponse : le front s'en sert pour afficher ou non les boutons,
// mais la vraie vérification reste faite ici, côté serveur
function toJSON(recipe, user) {
  return { ...recipe.toJSON(), canEdit: canEdit(recipe, user) };
}

function findFull(id) {
  return Recipe.findByPk(id, { include: [AUTHOR, INGREDIENTS] });
}

// ----- Lecture -----

// Lister les recettes visibles
//   ?scope=public -> uniquement les recettes publiques
//   ?scope=mine   -> uniquement mes recettes (publiques et privées)
//   sans scope    -> les publiques + les miennes (un admin voit tout, pour la modération)
router.get("/", async (req, res) => {
  const { scope } = req.query;
  let where;

  if (scope === "public") where = { isPublic: true };
  else if (scope === "mine") where = { userId: req.user.id };
  else if (isAdmin(req.user)) where = {};
  else where = { [Op.or]: [{ isPublic: true }, { userId: req.user.id }] };

  const recipes = await Recipe.findAll({
    where,
    include: [AUTHOR, INGREDIENTS],
    order: [["createdAt", "DESC"]],
  });
  res.json(recipes.map((recipe) => toJSON(recipe, req.user)));
});

// Statistiques globales sur les recettes : réservé aux admins (supervision des données)
// Placée AVANT "/:id", sinon Express prendrait "stats" pour un id de recette
router.get("/stats", async (req, res) => {
  if (!isAdmin(req.user)) {
    return res.status(403).json({ message: "Réservé aux administrateurs" });
  }

  const recipes = await Recipe.findAll({ attributes: ["isPublic", "userId"], include: AUTHOR });

  const byAuthor = {};
  for (const recipe of recipes) {
    const username = recipe.author?.username ?? "inconnu";
    byAuthor[username] ??= { username, total: 0, public: 0 };
    byAuthor[username].total += 1;
    if (recipe.isPublic) byAuthor[username].public += 1;
  }

  const publicCount = recipes.filter((recipe) => recipe.isPublic).length;
  res.json({
    total: recipes.length,
    public: publicCount,
    private: recipes.length - publicCount,
    byAuthor: Object.values(byAuthor).sort((a, b) => b.total - a.total),
  });
});

// Récupérer une recette
// Si elle est privée et pas à moi : 404 (et pas 403), pour ne même pas révéler qu'elle existe
router.get("/:id", async (req, res) => {
  const recipe = await findFull(req.params.id);
  if (!recipe || !canSee(recipe, req.user)) {
    return res.status(404).json({ message: "Recette introuvable" });
  }
  res.json(toJSON(recipe, req.user));
});

// ----- Écriture -----

const MAX_INGREDIENTS = 50;

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

// Valide le corps de la requête et ne garde QUE les champs autorisés.
// userId n'est jamais lu depuis le body : il vient toujours du token (req.user.id),
// sinon n'importe qui pourrait créer ou réattribuer une recette au nom d'un autre.
function parseRecipe(body = {}) {
  const title = cleanText(body.title);
  const description = cleanText(body.description);
  const instructions = cleanText(body.instructions);

  if (!title || title.length > 100) return { error: "Le titre est obligatoire (100 caractères max)" };
  if (description.length > 1000) return { error: "La description fait 1000 caractères max" };
  if (!instructions || instructions.length > 10000) return { error: "Les instructions sont obligatoires (10 000 caractères max)" };
  if (!Array.isArray(body.ingredients) || body.ingredients.length === 0) return { error: "Ajoute au moins un ingrédient" };
  if (body.ingredients.length > MAX_INGREDIENTS) return { error: `${MAX_INGREDIENTS} ingrédients maximum` };

  const ingredients = [];
  const seen = new Set();
  for (const line of body.ingredients) {
    const ingredientId = line?.ingredientId;
    const quantity = Number(line?.quantity);
    if (typeof ingredientId !== "string" || !ingredientId) return { error: "Ingrédient invalide" };
    if (seen.has(ingredientId)) return { error: "Un ingrédient apparaît deux fois" };
    if (!(quantity > 0) || quantity > 100000) return { error: "Chaque quantité doit être un nombre positif" };
    seen.add(ingredientId);
    ingredients.push({ ingredientId, quantity });
  }

  return {
    data: { title, description: description || null, instructions, isPublic: body.isPublic === true },
    ingredients,
  };
}

// Vérifie que tous les ingrédients envoyés existent bien dans le catalogue
async function allIngredientsExist(ingredients) {
  const ids = ingredients.map((line) => line.ingredientId);
  const count = await Ingredient.count({ where: { id: ids } });
  return count === ids.length;
}

// Créer une recette (elle appartient toujours à l'utilisateur connecté)
router.post("/", async (req, res) => {
  const { data, ingredients, error } = parseRecipe(req.body);
  if (error) return res.status(400).json({ message: error });
  if (!(await allIngredientsExist(ingredients))) return res.status(400).json({ message: "Ingrédient introuvable" });

  // Transaction : soit la recette ET ses ingrédients sont enregistrés, soit rien du tout
  const recipe = await connection.transaction(async (transaction) => {
    const created = await Recipe.create({ ...data, userId: req.user.id }, { transaction });
    await RecipeIngredient.bulkCreate(
      ingredients.map((line) => ({ ...line, recipeId: created.id })),
      { transaction },
    );
    return created;
  });

  res.status(201).json(toJSON(await findFull(recipe.id), req.user));
});

// Cherche une recette à modifier / supprimer et renvoie l'erreur adaptée si ce n'est pas permis
//   - privée et pas à moi : 404 (on ne révèle pas son existence)
//   - publique mais pas à moi : 403 Forbidden
async function findEditable(req, res) {
  const recipe = await Recipe.findByPk(req.params.id);
  if (!recipe || !canSee(recipe, req.user)) {
    res.status(404).json({ message: "Recette introuvable" });
    return null;
  }
  if (!canEdit(recipe, req.user)) {
    res.status(403).json({ message: "Tu ne peux modifier que tes propres recettes" });
    return null;
  }
  return recipe;
}

// Modifier une recette (remplace le titre, le texte, la visibilité et la liste d'ingrédients)
router.put("/:id", async (req, res) => {
  const recipe = await findEditable(req, res);
  if (!recipe) return;

  const { data, ingredients, error } = parseRecipe(req.body);
  if (error) return res.status(400).json({ message: error });
  if (!(await allIngredientsExist(ingredients))) return res.status(400).json({ message: "Ingrédient introuvable" });

  await connection.transaction(async (transaction) => {
    await recipe.update(data, { transaction });
    await RecipeIngredient.destroy({ where: { recipeId: recipe.id }, transaction });
    await RecipeIngredient.bulkCreate(
      ingredients.map((line) => ({ ...line, recipeId: recipe.id })),
      { transaction },
    );
  });

  res.json(toJSON(await findFull(recipe.id), req.user));
});

// Supprimer une recette (ses lignes d'ingrédients sont supprimées avec)
router.delete("/:id", async (req, res) => {
  const recipe = await findEditable(req, res);
  if (!recipe) return;

  await recipe.destroy();
  res.status(204).end();
});

export default router;
