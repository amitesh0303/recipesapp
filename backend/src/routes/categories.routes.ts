import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.get("/", async (_req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
    });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

const createCategorySchema = z.object({
  name: z.string().min(1),
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { name } = createCategorySchema.parse(req.body);
    const category = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
});

export default router;
