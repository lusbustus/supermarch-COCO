import db from "./models/db.js";
import User from "./models/user.js";
import Ingredient from "./models/ingredient.js";
import ShoppingList from "./models/shoppingList.js";
import ShoppingListItem from "./models/shoppingListItem.js";

await db.sync({ force: true });
await User.create({ username: "admin", password: "password123", role: "ADMIN" });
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

console.log("base synchronisée et remplie");
await db.close();
