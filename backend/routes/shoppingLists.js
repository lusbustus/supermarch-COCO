import express from "express";
import ShoppingList from "../models/shoppingList.js";
import ShoppingListItem from "../models/shoppingListItem.js";
import Ingredient from "../models/ingredient.js";
import Recipe from "../models/recipe.js";
import "../models/recipeIngredient.js";

const router = express.Router();

// Cherche une liste qui appartient à l'utilisateur connecté (null sinon)
function findMyList(listId, userId) {
  return ShoppingList.findOne({ where: { id: listId, userId } });
}

// Cherche un article qui se trouve dans une liste de l'utilisateur connecté (null sinon)
async function findMyItem(itemId, userId) {
  const item = await ShoppingListItem.findByPk(itemId, { include: ShoppingList });
  if (!item || item.ShoppingList.userId !== userId) return null;
  return item;
}

// ----- Listes de courses -----

// Récupérer toutes mes listes
router.get("/", async (req, res) => {
  const lists = await ShoppingList.findAll({
    where: { userId: req.user.id },
    order: [["createdAt", "DESC"]],
  });
  res.json(lists);
});

// Récupérer une de mes listes avec ses articles
router.get("/:id", async (req, res) => {
  const list = await ShoppingList.findOne({
    where: { id: req.params.id, userId: req.user.id },
    include: { model: ShoppingListItem, as: "items", include: Ingredient },
    order: [[{ model: ShoppingListItem, as: "items" }, "createdAt", "ASC"]],
  });
  if (!list) return res.status(404).json({ message: "Liste introuvable" });
  res.json(list);
});

// Créer une liste
router.post("/", async (req, res) => {
  const name = req.body.name?.trim();
  if (!name) return res.status(400).json({ message: "Le nom est obligatoire" });

  const list = await ShoppingList.create({ name, userId: req.user.id });
  res.status(201).json(list);
});

// Renommer une liste
router.put("/:id", async (req, res) => {
  const list = await findMyList(req.params.id, req.user.id);
  if (!list) return res.status(404).json({ message: "Liste introuvable" });

  const name = req.body.name?.trim();
  if (!name) return res.status(400).json({ message: "Le nom est obligatoire" });

  await list.update({ name });
  res.json(list);
});

// Supprimer une liste (ses articles sont supprimés avec)
router.delete("/:id", async (req, res) => {
  const list = await findMyList(req.params.id, req.user.id);
  if (!list) return res.status(404).json({ message: "Liste introuvable" });

  await list.destroy();
  res.status(204).end();
});

// ----- Articles d'une liste -----

// Ajouter un ingrédient à la liste (s'il y est déjà, on additionne la quantité)
router.post("/:id/items", async (req, res) => {
  const list = await findMyList(req.params.id, req.user.id);
  if (!list) return res.status(404).json({ message: "Liste introuvable" });

  const { ingredientId } = req.body;
  const quantity = Number(req.body.quantity ?? 1);
  if (!(quantity > 0)) return res.status(400).json({ message: "La quantité doit être positive" });

  const ingredient = ingredientId && await Ingredient.findByPk(ingredientId);
  if (!ingredient) return res.status(400).json({ message: "Ingrédient introuvable" });

  const existing = await ShoppingListItem.findOne({
    where: { shoppingListId: list.id, ingredientId },
  });
  if (existing) {
    await existing.update({ quantity: existing.quantity + quantity });
    return res.json(existing);
  }

  const item = await ShoppingListItem.create({ shoppingListId: list.id, ingredientId, quantity });
  res.status(201).json(item);
});

// Cocher / décocher un article (ou changer sa quantité)
router.patch("/items/:itemId", async (req, res) => {
  const item = await findMyItem(req.params.itemId, req.user.id);
  if (!item) return res.status(404).json({ message: "Article introuvable" });

  const changes = {};
  if (req.body.checked !== undefined) changes.checked = Boolean(req.body.checked);
  if (req.body.quantity !== undefined) {
    const quantity = Number(req.body.quantity);
    if (!(quantity > 0)) return res.status(400).json({ message: "La quantité doit être positive" });
    changes.quantity = quantity;
  }

  await item.update(changes);
  res.json(item);
});

// Retirer un article de la liste
router.delete("/items/:itemId", async (req, res) => {
  const item = await findMyItem(req.params.itemId, req.user.id);
  if (!item) return res.status(404).json({ message: "Article introuvable" });

  await item.destroy();
  res.status(204).end();
});

// ----- Import depuis une recette -----

// Ajouter tous les ingrédients d'une recette à la liste
router.post("/:id/add-recipe/:recipeId", async (req, res) => {
  const list = await findMyList(req.params.id, req.user.id);
  if (!list) return res.status(404).json({ message: "Liste introuvable" });

  // On ne peut importer qu'une recette publique, la sienne, ou n'importe laquelle si on est admin
  const recipe = await Recipe.findByPk(req.params.recipeId, {
    include: { model: Ingredient, as: "ingredients" },
  });
  const canSee = recipe && (recipe.isPublic || recipe.userId === req.user.id || req.user.role === "ADMIN");
  if (!canSee) return res.status(404).json({ message: "Recette introuvable" });

  // Pour chaque ingrédient : on additionne s'il est déjà dans la liste, sinon on l'ajoute
  for (const ingredient of recipe.ingredients) {
    const quantity = ingredient.RecipeIngredient.quantity;
    const existing = await ShoppingListItem.findOne({
      where: { shoppingListId: list.id, ingredientId: ingredient.id },
    });
    if (existing) {
      await existing.update({ quantity: existing.quantity + quantity });
    } else {
      await ShoppingListItem.create({ shoppingListId: list.id, ingredientId: ingredient.id, quantity });
    }
  }

  res.json({ message: `${recipe.ingredients.length} ingrédient(s) ajouté(s) à la liste` });
});

export default router;
