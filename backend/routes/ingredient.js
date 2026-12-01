import { Router } from "express";
import Ingredient from "../models/ingredient.js";
import checkAdmin from "../middlewares/check-admin.js";

const router = new Router();

router.get("/", async (req, res) => {
    const ingredients = await Ingredient.findAll({
        attributes: ["id", "name", "unit"],
        order: [["name", "ASC"]],
    });
    res.json(ingredients);
});

router.post("/", checkAdmin, async (req, res) => {
    try {
        const { name, unit } = req.body;
        const ingredient = await Ingredient.create({ name, unit });
        res.status(201).json(ingredient);
    } catch {
        res.sendStatus(400);
    }
});

router.put("/:id", checkAdmin, async (req, res) => {
    try {
        const ingredient = await Ingredient.findByPk(req.params.id);
        if (!ingredient) return res.sendStatus(404);
        await ingredient.update(req.body);
        res.json(ingredient);
    } catch {
        res.sendStatus(400);
    }
});

router.delete("/:id", checkAdmin, async (req, res) => {
    const ingredient = await Ingredient.findByPk(req.params.id);
    if (!ingredient) return res.sendStatus(404);
    await ingredient.destroy();
    res.sendStatus(204);
});

export default router;