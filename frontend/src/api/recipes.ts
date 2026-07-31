import { apiFetch } from "./client";
import type { Category, Recipe, RecipeFormValues } from "../types";

export interface RecipeFilters {
  search?: string;
  categoryId?: string;
  difficulty?: string;
  mine?: boolean;
}

export function fetchRecipes(filters: RecipeFilters = {}) {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.categoryId) params.set("categoryId", filters.categoryId);
  if (filters.difficulty) params.set("difficulty", filters.difficulty);
  if (filters.mine) params.set("mine", "true");

  const query = params.toString();
  return apiFetch<{ recipes: Recipe[] }>(`/recipes${query ? `?${query}` : ""}`);
}

export function fetchRecipe(id: string) {
  return apiFetch<{ recipe: Recipe }>(`/recipes/${id}`);
}

function toPayload(values: RecipeFormValues) {
  return {
    ...values,
    imageUrl: values.imageUrl || undefined,
    categoryId: values.categoryId || undefined,
    ingredients: values.ingredients.filter((i) => i.name.trim() && i.quantity.trim()),
  };
}

export function createRecipe(values: RecipeFormValues) {
  return apiFetch<{ recipe: Recipe }>("/recipes", {
    method: "POST",
    body: JSON.stringify(toPayload(values)),
  });
}

export function updateRecipe(id: string, values: RecipeFormValues) {
  return apiFetch<{ recipe: Recipe }>(`/recipes/${id}`, {
    method: "PUT",
    body: JSON.stringify(toPayload(values)),
  });
}

export function deleteRecipe(id: string) {
  return apiFetch<void>(`/recipes/${id}`, { method: "DELETE" });
}

export function fetchCategories() {
  return apiFetch<{ categories: Category[] }>("/categories");
}
