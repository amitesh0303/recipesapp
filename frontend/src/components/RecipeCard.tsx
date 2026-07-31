import { Link } from "react-router-dom";
import type { Recipe } from "../types";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1495195134817-aeb325a55b65?auto=format&fit=crop&w=600&q=60";

export default function RecipeCard({ recipe }: { recipe: Recipe }) {
  const totalTime = recipe.prepTime + recipe.cookTime;

  return (
    <Link to={`/recipes/${recipe.id}`} className="recipe-card">
      <div className="recipe-card-image">
        <img src={recipe.imageUrl || FALLBACK_IMAGE} alt={recipe.title} loading="lazy" />
        <span className={`badge badge-${recipe.difficulty.toLowerCase()}`}>
          {recipe.difficulty}
        </span>
      </div>
      <div className="recipe-card-body">
        <h3>{recipe.title}</h3>
        <p className="recipe-card-desc">{recipe.description}</p>
        <div className="recipe-card-meta">
          <span>⏱ {totalTime} min</span>
          <span>🍽 {recipe.servings} servings</span>
          {recipe.category && <span className="tag">{recipe.category.name}</span>}
        </div>
        <div className="recipe-card-author">by {recipe.author.name}</div>
      </div>
    </Link>
  );
}
