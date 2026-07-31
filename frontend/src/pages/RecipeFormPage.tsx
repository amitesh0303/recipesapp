import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  createRecipe,
  fetchCategories,
  fetchRecipe,
  updateRecipe,
} from "../api/recipes";
import type { Category, Difficulty, RecipeFormValues } from "../types";
import { ApiError } from "../api/client";

const emptyIngredient = { name: "", quantity: "" };

const emptyForm: RecipeFormValues = {
  title: "",
  description: "",
  instructions: "",
  prepTime: 10,
  cookTime: 10,
  servings: 2,
  difficulty: "Medium",
  imageUrl: "",
  categoryId: "",
  ingredients: [{ ...emptyIngredient }],
};

export default function RecipeFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<RecipeFormValues>(emptyForm);
  const [loading, setLoading] = useState(isEditing);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories()
      .then(({ categories }) => setCategories(categories))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!id) return;
    fetchRecipe(id)
      .then(({ recipe }) => {
        setForm({
          title: recipe.title,
          description: recipe.description,
          instructions: recipe.instructions,
          prepTime: recipe.prepTime,
          cookTime: recipe.cookTime,
          servings: recipe.servings,
          difficulty: recipe.difficulty,
          imageUrl: recipe.imageUrl || "",
          categoryId: recipe.categoryId || "",
          ingredients: recipe.ingredients.length
            ? recipe.ingredients.map((i) => ({ name: i.name, quantity: i.quantity }))
            : [{ ...emptyIngredient }],
        });
      })
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load recipe")
      )
      .finally(() => setLoading(false));
  }, [id]);

  function updateField<K extends keyof RecipeFormValues>(key: K, value: RecipeFormValues[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateIngredient(index: number, key: "name" | "quantity", value: string) {
    setForm((prev) => {
      const ingredients = [...prev.ingredients];
      ingredients[index] = { ...ingredients[index], [key]: value };
      return { ...prev, ingredients };
    });
  }

  function addIngredient() {
    setForm((prev) => ({
      ...prev,
      ingredients: [...prev.ingredients, { ...emptyIngredient }],
    }));
  }

  function removeIngredient(index: number) {
    setForm((prev) => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== index),
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const validIngredients = form.ingredients.filter(
      (i) => i.name.trim() && i.quantity.trim()
    );
    if (validIngredients.length === 0) {
      setError("Please add at least one ingredient with a name and quantity.");
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing && id) {
        const { recipe } = await updateRecipe(id, form);
        navigate(`/recipes/${recipe.id}`);
      } else {
        const { recipe } = await createRecipe(form);
        navigate(`/recipes/${recipe.id}`);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to save recipe");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="page-loading">Loading...</p>;

  return (
    <div className="page">
      <h1>{isEditing ? "Edit Recipe" : "New Recipe"}</h1>

      <form className="recipe-form" onSubmit={handleSubmit}>
        {error && <p className="error-text">{error}</p>}

        <label>
          Title
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => updateField("title", e.target.value)}
          />
        </label>

        <label>
          Description
          <textarea
            required
            rows={2}
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
          />
        </label>

        <div className="form-row">
          <label>
            Prep time (min)
            <input
              type="number"
              min={0}
              required
              value={form.prepTime}
              onChange={(e) => updateField("prepTime", Number(e.target.value))}
            />
          </label>
          <label>
            Cook time (min)
            <input
              type="number"
              min={0}
              required
              value={form.cookTime}
              onChange={(e) => updateField("cookTime", Number(e.target.value))}
            />
          </label>
          <label>
            Servings
            <input
              type="number"
              min={1}
              required
              value={form.servings}
              onChange={(e) => updateField("servings", Number(e.target.value))}
            />
          </label>
        </div>

        <div className="form-row">
          <label>
            Difficulty
            <select
              value={form.difficulty}
              onChange={(e) => updateField("difficulty", e.target.value as Difficulty)}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </label>

          <label>
            Category
            <select
              value={form.categoryId}
              onChange={(e) => updateField("categoryId", e.target.value)}
            >
              <option value="">None</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label>
          Image URL (optional)
          <input
            type="url"
            placeholder="https://..."
            value={form.imageUrl}
            onChange={(e) => updateField("imageUrl", e.target.value)}
          />
        </label>

        <fieldset className="ingredients-fieldset">
          <legend>Ingredients</legend>
          {form.ingredients.map((ing, idx) => (
            <div className="ingredient-row" key={idx}>
              <input
                type="text"
                placeholder="Quantity (e.g. 2 cups)"
                value={ing.quantity}
                onChange={(e) => updateIngredient(idx, "quantity", e.target.value)}
              />
              <input
                type="text"
                placeholder="Ingredient (e.g. Flour)"
                value={ing.name}
                onChange={(e) => updateIngredient(idx, "name", e.target.value)}
              />
              <button
                type="button"
                className="btn-icon-remove"
                onClick={() => removeIngredient(idx)}
                disabled={form.ingredients.length === 1}
                aria-label="Remove ingredient"
              >
                ✕
              </button>
            </div>
          ))}
          <button type="button" className="btn-secondary" onClick={addIngredient}>
            + Add ingredient
          </button>
        </fieldset>

        <label>
          Instructions
          <textarea
            required
            rows={8}
            placeholder="Step-by-step instructions..."
            value={form.instructions}
            onChange={(e) => updateField("instructions", e.target.value)}
          />
        </label>

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? "Saving..." : isEditing ? "Save changes" : "Create recipe"}
        </button>
      </form>
    </div>
  );
}
