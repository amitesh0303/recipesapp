import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchRecipes } from "../api/recipes";
import type { Recipe } from "../types";
import RecipeCard from "../components/RecipeCard";

export default function MyRecipesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchRecipes({ mine: true })
      .then(({ recipes }) => setRecipes(recipes))
      .catch(() => setError("Failed to load your recipes"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Recipes</h1>
        <Link to="/recipes/new" className="btn-primary-link">
          + New Recipe
        </Link>
      </div>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p className="page-loading">Loading...</p>
      ) : recipes.length === 0 ? (
        <p className="empty-state">
          You haven't added any recipes yet. <Link to="/recipes/new">Create your first one</Link>.
        </p>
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
