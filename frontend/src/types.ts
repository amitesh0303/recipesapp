export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Ingredient {
  id?: string;
  name: string;
  quantity: string;
}

export type Difficulty = "Easy" | "Medium" | "Hard";

export interface Recipe {
  id: string;
  title: string;
  description: string;
  instructions: string;
  prepTime: number;
  cookTime: number;
  servings: number;
  difficulty: Difficulty;
  imageUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  authorId: string;
  author: { id: string; name: string };
  categoryId?: string | null;
  category?: Category | null;
  ingredients: Ingredient[];
}

export interface RecipeFormValues {
  title: string;
  description: string;
  instructions: string;
  prepTime: number;
  cookTime: number;
  servings: number;
  difficulty: Difficulty;
  imageUrl: string;
  categoryId: string;
  ingredients: Ingredient[];
}
