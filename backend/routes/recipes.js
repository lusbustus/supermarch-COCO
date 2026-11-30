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

// Récupérer une recette
// Si elle est privée et pas à moi : 404 (et pas 403), pour ne même pas révéler qu'elle existe
router.get("/:id", async (req, res) => {
  const recipe = await findFull(req.params.id);
  if (!recipe || !canSee(recipe, req.user)) {
    return res.status(404).json({ message: "Recette introuvable" });
  }
  res.json(toJSON(recipe, req.user));
});

export default router;
