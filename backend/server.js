import "dotenv/config";
import express from "express";
import cors from "cors";
import securityRouter from "./routes/security.js";
import ingredientRouter from "./routes/ingredient.js";
import checkAuth from "./middlewares/check-auth.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", securityRouter);
app.use("/api/ingredients", checkAuth, ingredientRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Serveur lancé sur http://localhost:${PORT}`);
});