import "dotenv/config";
import express from "express";
import cors from "cors";
import securityRouter from "./routes/security.js";
import ingredientRouter from "./routes/ingredient.js";
import recipesRouter from "./routes/recipes.js";
import shoppingListsRouter from "./routes/shoppingLists.js";
import checkAuth from "./middlewares/check-auth.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", securityRouter);
app.use("/api/ingredients", checkAuth, ingredientRouter);
app.use("/api/recipes", checkAuth, recipesRouter);
app.use("/api/shopping-lists", checkAuth, shoppingListsRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Serveur lancé sur http://localhost:${PORT}`);
});