import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Components
import Navbar from "./components/Navbar";
import PrivateRoute from "./components/PrivateRoute";

// Pages
import Home from "./pages/Home";
import RecipeSearch from "./pages/RecipeSearch";
import RecipeDetails from "./pages/RecipeDetails";
import MealPlanner from "./pages/MealPlanner";
import ShoppingList from "./pages/ShoppingList";
import SavedRecipes from "./pages/SavedRecipes";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";

// CSS
import "./App.css";

function App() {
  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content">
        <Routes>
          {/* ================= PUBLIC ROUTES ================= */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* ================= PRIVATE ROUTES ================= */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <div className="container">
                  <Home />
                </div>
              </PrivateRoute>
            }
          />

          <Route
            path="/search"
            element={
              <PrivateRoute>
                <div className="container">
                  <RecipeSearch />
                </div>
              </PrivateRoute>
            }
          />

          <Route
            path="/recipe/:id"
            element={
              <PrivateRoute>
                <div className="container">
                  <RecipeDetails />
                </div>
              </PrivateRoute>
            }
          />

          <Route
            path="/meal-planner"
            element={
              <PrivateRoute>
                <div className="container">
                  <MealPlanner />
                </div>
              </PrivateRoute>
            }
          />

          <Route
            path="/shopping-list"
            element={
              <PrivateRoute>
                <div className="container">
                  <ShoppingList />
                </div>
              </PrivateRoute>
            }
          />

          <Route
            path="/saved"
            element={
              <PrivateRoute>
                <div className="container">
                  <SavedRecipes />
                </div>
              </PrivateRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <div className="container">
                  <Profile />
                </div>
              </PrivateRoute>
            }
          />

          {/* ================= FALLBACK ================= */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <ToastContainer position="bottom-right" autoClose={3000} />
    </div>
  );
}

export default App;
