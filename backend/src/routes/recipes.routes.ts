import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, optionalAuth } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";

const router = Router();

const ingredientSchema = z.object({
  name: z.string().min(1),
  quantity: z.string().min(1),
});

const recipeSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  instructions: z.string().min(1, "Instructions are required"),
  prepTime: z.number().int().nonnegative(),
  cookTime: z.number().int().nonnegative(),
  servings: z.number().int().positive(),
  difficulty: z.enum(["Easy", "Medium", "Hard"]).default("Medium"),
  imageUrl: z.string().url().optional().or(z.literal("")),
  categoryId: z.string().optional().nullable(),
  ingredients: z.array(ingredientSchema).min(1, "At least one ingredient is required"),
});

const recipeInclude = {
  author: { select: { id: true, name: true } },
  category: true,
  ingredients: true,
};

// GET /api/recipes?search=&categoryId=&difficulty=&mine=
router.get("/", optionalAuth, async (req, res, next) => {
  try {
    const { search, categoryId, difficulty, mine } = req.query as Record<string, string | undefined>;

    const where: any = {};

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (difficulty) {
      where.difficulty = difficulty;
    }

    if (mine === "true") {
      if (!req.user) {
        throw new ApiError(401, "Must be logged in to filter by your recipes");
      }
      where.authorId = req.user.userId;
    }

    const recipes = await prisma.recipe.findMany({
      where,
      include: recipeInclude,
      orderBy: { createdAt: "desc" },
    });

    res.json({ recipes });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const recipe = await prisma.recipe.findUnique({
      where: { id: req.params.id },
      include: recipeInclude,
    });
    if (!recipe) {
      throw new ApiError(404, "Recipe not found");
    }
    res.json({ recipe });
  } catch (err) {
    next(err);
  }
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const data = recipeSchema.parse(req.body);

    const recipe = await prisma.recipe.create({
      data: {
        title: data.title,
        description: data.description,
        instructions: data.instructions,
        prepTime: data.prepTime,
        cookTime: data.cookTime,
        servings: data.servings,
        difficulty: data.difficulty,
        imageUrl: data.imageUrl || null,
        categoryId: data.categoryId || null,
        authorId: req.user!.userId,
        ingredients: {
          create: data.ingredients,
        },
      },
      include: recipeInclude,
    });

    res.status(201).json({ recipe });
  } catch (err) {
    next(err);
  }
});

router.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const data = recipeSchema.parse(req.body);

    const existing = await prisma.recipe.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      throw new ApiError(404, "Recipe not found");
    }
    if (existing.authorId !== req.user!.userId) {
      throw new ApiError(403, "You can only edit your own recipes");
    }

    const recipe = await prisma.$transaction(async (tx) => {
      await tx.ingredient.deleteMany({ where: { recipeId: req.params.id } });
      return tx.recipe.update({
        where: { id: req.params.id },
        data: {
          title: data.title,
          description: data.description,
          instructions: data.instructions,
          prepTime: data.prepTime,
          cookTime: data.cookTime,
          servings: data.servings,
          difficulty: data.difficulty,
          imageUrl: data.imageUrl || null,
          categoryId: data.categoryId || null,
          ingredients: {
            create: data.ingredients,
          },
        },
        include: recipeInclude,
      });
    });

    res.json({ recipe });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const existing = await prisma.recipe.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      throw new ApiError(404, "Recipe not found");
    }
    if (existing.authorId !== req.user!.userId) {
      throw new ApiError(403, "You can only delete your own recipes");
    }

    await prisma.recipe.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
