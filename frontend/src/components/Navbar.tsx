import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          🍳 Recipe Box
        </Link>
        <nav className="nav-links">
          <Link to="/">Browse</Link>
          {user ? (
            <>
              <Link to="/recipes/new">New Recipe</Link>
              <Link to="/my-recipes">My Recipes</Link>
              <span className="nav-user">Hi, {user.name}</span>
              <button className="btn-link" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register" className="btn-primary-link">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
