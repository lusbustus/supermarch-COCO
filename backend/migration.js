import db from "./models/db.js";
import User from "./models/user.js";
import Ingredient from "./models/ingredient.js";
import ShoppingList from "./models/shoppingList.js";
import ShoppingListItem from "./models/shoppingListItem.js";
import Recipe from "./models/recipe.js";
import RecipeIngredient from "./models/recipeIngredient.js";

await db.sync({ force: true });
const admin = await User.create({ username: "admin", password: "password123", role: "ADMIN" });
const user = await User.create({ username: "user", password: "password123", role: "USER" });
const ingredients = await Ingredient.bulkCreate([
    { name: "Farine", unit: "g" },
    { name: "Sucre", unit: "g" },
    { name: "Lait", unit: "ml" },
    { name: "Œuf", unit: "pièce" },
]);

// Liste de courses de test pour le compte "user"
const list = await ShoppingList.create({ name: "Courses de la semaine", userId: user.id });
await ShoppingListItem.bulkCreate([
    { shoppingListId: list.id, ingredientId: ingredients[0].id, quantity: 500 },
    { shoppingListId: list.id, ingredientId: ingredients[3].id, quantity: 6 },
]);

// Recettes de test : une publique et une privée pour "user", une privée pour "admin"
const crepes = await Recipe.create({
    title: "Crêpes",
    description: "La recette de base, rapide et inratable.",
    instructions: "Mélanger la farine et le sucre.\nAjouter les œufs puis le lait petit à petit.\nLaisser reposer 1 h et cuire à la poêle.",
    isPublic: true,
    userId: user.id,
});
const gateau = await Recipe.create({
    title: "Gâteau secret de mamie",
    instructions: "Recette privée : visible uniquement par son auteur (et l'admin).",
    isPublic: false,
    userId: user.id,
});
const flan = await Recipe.create({
    title: "Flan de l'admin",
    instructions: "Recette privée de l'admin : le compte user ne doit pas la voir.",
    isPublic: false,
    userId: admin.id,
});
await RecipeIngredient.bulkCreate([
    { recipeId: crepes.id, ingredientId: ingredients[0].id, quantity: 250 },
    { recipeId: crepes.id, ingredientId: ingredients[1].id, quantity: 30 },
    { recipeId: crepes.id, ingredientId: ingredients[2].id, quantity: 500 },
    { recipeId: crepes.id, ingredientId: ingredients[3].id, quantity: 4 },
    { recipeId: gateau.id, ingredientId: ingredients[0].id, quantity: 200 },
    { recipeId: gateau.id, ingredientId: ingredients[3].id, quantity: 3 },
    { recipeId: flan.id, ingredientId: ingredients[2].id, quantity: 750 },
    { recipeId: flan.id, ingredientId: ingredients[3].id, quantity: 4 },
]);

console.log("base synchronisée et remplie");
await db.close();
