import db from "./models/db.js";
import User from "./models/user.js";
import Ingredient from "./models/ingredient.js";

await db.sync({ force: true });
await User.create({ username: "admin", password: "password123", role: "ADMIN" });
await User.create({ username: "user", password: "password123", role: "USER" });
await Ingredient.bulkCreate([
    { name: "Farine", unit: "g" },
    { name: "Sucre", unit: "g" },
    { name: "Lait", unit: "ml" },
    { name: "Œuf", unit: "pièce" },
]);
console.log("base synchronisée et remplie");
await db.close();