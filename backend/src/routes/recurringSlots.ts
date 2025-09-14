import { Router } from "express";
import { z } from "zod";
import prisma from "../prismaClient";
import { error } from "console";

const router = Router();

const createSchema = z.object({
    weekday: z.number().int().min(0).max(6),
    startTime: z.string().regex(/^\d{2}:\d{2}:\d{2}$/),
    endTime: z.string().regex(/^\d{2}:\d{2}:\d{2}$/),
    title: z.string().optional()
});

router.get("/health", (req, res) => {
    res.send("Health checkpoint 1 working...")
});

router.post("/", async (req, res) => {
    try {
        const input = createSchema.parse(req.body);
        if (input.startTime >= input.endTime) return res.status(400).json({ error: "startTime must be before endTime" });

        const created = await prisma.recurringSlot.create({ data: input});
        res.status(201).json(created);
    } catch (err: any) {
        res.status(400).json({ error: err.message});
    }
});

router.put("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const input = createSchema.partial().parse(req.body);
        if ((input.startTime && input.endTime) && input.startTime >= input.endTime) return res.status(400).json({ error: "startTime must be before endTime" });

        const updated = await prisma.recurringSlot.update({ where: { id }, data: input });
        res.json(updated);
    } catch (err: any) {
        res.status(400).json({ error: err.message });
    }
});

router.delete("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const updated = await prisma.recurringSlot.update({ where: { id }, data: { active: false } });
        res.json(updated).status(200).end();
    } catch (err: any) {
       res.status(400).json({ error: err.message }); 
    }
});

export default router;