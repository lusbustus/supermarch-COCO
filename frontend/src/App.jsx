import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import LoginPage from "./pages/login";
import IngredientsPage from "./pages/IngredientsPage";
import ShoppingLists from "./views/ShoppingLists";
import ShoppingListDetail from "./views/ShoppingListDetail";

const Placeholder = ({ title }) => (
    <div style={{ padding: "30px" }}>
        <h2>{title}</h2>
    </div>
);

export default function App() {
    const { token, user, logout } = useAuth();

    return (
        <BrowserRouter>
            {token && (
                <nav style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "12px 24px", borderBottom: "1px solid #ddd"
                }}>
                    <div style={{ display: "flex", gap: "16px" }}>
                        <Link to="/recipes">Recettes</Link>
                        <Link to="/ingredients">Ingrédients</Link>
                        <Link to="/shopping-lists">Mes listes</Link>
                    </div>
                    <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                        <span>{user?.username} ({user?.role})</span>
                        <button type="button" onClick={logout}>Déconnexion</button>
                    </div>
                </nav>
            )}

            <Routes>
                <Route path="/login" element={!token ? <LoginPage /> : <Navigate to="/ingredients" />} />
                <Route path="/ingredients" element={token ? <IngredientsPage /> : <Navigate to="/login" />} />

                {/* Routes Recettes */}
                <Route path="/recipes" element={token ? <Placeholder title="Recettes" /> : <Navigate to="/login" />} />
                <Route path="/recipes/:id" element={token ? <Placeholder title="Détail de la recette" /> : <Navigate to="/login" />} />

                {/* Routes Listes de courses */}
                <Route path="/shopping-lists" element={token ? <ShoppingLists /> : <Navigate to="/login" />} />
                <Route path="/shopping-lists/:id" element={token ? <ShoppingListDetail /> : <Navigate to="/login" />} />

                <Route path="*" element={<Navigate to={token ? "/ingredients" : "/login"} />} />
            </Routes>
        </BrowserRouter>
    );
}