import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteRecipe, fetchRecipe } from "../api/recipes";
import type { Recipe } from "../types";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../api/client";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1495195134817-aeb325a55b65?auto=format&fit=crop&w=900&q=60";

export default function RecipeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchRecipe(id)
      .then(({ recipe }) => setRecipe(recipe))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load recipe")
      )
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!recipe) return;
    if (!window.confirm(`Delete "${recipe.title}"? This cannot be undone.`)) return;

    setDeleting(true);
    try {
      await deleteRecipe(recipe.id);
      navigate("/my-recipes", { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to delete recipe");
      setDeleting(false);
    }
  }

  if (loading) return <p className="page-loading">Loading recipe...</p>;
  if (error) return <p className="error-text">{error}</p>;
  if (!recipe) return <p className="empty-state">Recipe not found.</p>;

  const isOwner = user && user.id === recipe.authorId;
  const totalTime = recipe.prepTime + recipe.cookTime;

  return (
    <div className="page recipe-detail">
      <Link to="/" className="back-link">
        ← Back to recipes
      </Link>

      <div className="recipe-detail-header">
        <img src={recipe.imageUrl || FALLBACK_IMAGE} alt={recipe.title} />
        <div>
          <span className={`badge badge-${recipe.difficulty.toLowerCase()}`}>
            {recipe.difficulty}
          </span>
          <h1>{recipe.title}</h1>
          <p>{recipe.description}</p>
          <div className="recipe-detail-meta">
            <span>⏱ Prep {recipe.prepTime} min</span>
            <span>🔥 Cook {recipe.cookTime} min</span>
            <span>⏳ Total {totalTime} min</span>
            <span>🍽 {recipe.servings} servings</span>
            {recipe.category && <span className="tag">{recipe.category.name}</span>}
          </div>
          <div className="recipe-detail-author">by {recipe.author.name}</div>

          {isOwner && (
            <div className="recipe-actions">
              <Link to={`/recipes/${recipe.id}/edit`} className="btn-secondary-link">
                Edit
              </Link>
              <button className="btn-danger" onClick={handleDelete} disabled={deleting}>
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="recipe-detail-body">
        <section>
          <h2>Ingredients</h2>
          <ul className="ingredient-list">
            {recipe.ingredients.map((ing, idx) => (
              <li key={ing.id || idx}>
                <span className="ingredient-quantity">{ing.quantity}</span> {ing.name}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Instructions</h2>
          <p className="instructions">{recipe.instructions}</p>
        </section>
      </div>
    </div>
  );
}
