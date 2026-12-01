import { Router } from "express";
import User from "../models/user.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const router = new Router();

router.post("/register", async (req, res) => {
    try {
        const { username, password } = req.body;
        await User.create({ username, password });
        res.sendStatus(201);
    } catch {
        res.sendStatus(400);
    }
});

router.post("/login", async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.sendStatus(400);

    const user = await User.findOne({ where: { username } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.sendStatus(401);
    }

    const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );

    res.json({ token });
});

export default router;