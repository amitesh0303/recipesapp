import { useEffect, useState } from "react";
import { fetchRecipes, fetchCategories } from "../api/recipes";
import type { Category, Recipe } from "../types";
import RecipeCard from "../components/RecipeCard";

const DIFFICULTIES = ["Easy", "Medium", "Hard"];

export default function HomePage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCategories()
      .then(({ categories }) => setCategories(categories))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError("");
    const timeout = setTimeout(() => {
      fetchRecipes({ search, categoryId, difficulty })
        .then(({ recipes }) => setRecipes(recipes))
        .catch(() => setError("Failed to load recipes. Is the backend running?"))
        .finally(() => setLoading(false));
    }, 250);

    return () => clearTimeout(timeout);
  }, [search, categoryId, difficulty]);

  return (
    <div className="page">
      <div className="hero-banner">
        <h1>Discover something delicious</h1>
        <p>Search, filter, and browse recipes shared by the community.</p>
      </div>

      <div className="filters">
        <input
          type="text"
          placeholder="Search recipes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
          <option value="">Any difficulty</option>
          {DIFFICULTIES.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p className="page-loading">Loading recipes...</p>
      ) : recipes.length === 0 ? (
        <p className="empty-state">No recipes found. Try a different search or filter.</p>
      ) : (
        <div className="recipe-grid">
          {recipes.map((r) => (
            <RecipeCard key={r.id} recipe={r} />
          ))}
        </div>
      )}
    </div>
  );
}
