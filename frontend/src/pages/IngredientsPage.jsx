import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import ConfirmModal from "../components/ConfirmModal";

const API_URL = "http://localhost:3000/api/ingredients";
const UNITS = ["g", "kg", "ml", "l", "pièce"];

export default function IngredientsPage() {
    const { token, user } = useAuth();
    const isAdmin = user?.role === "ADMIN";

    const [ingredients, setIngredients] = useState([]);
    const [name, setName] = useState("");
    const [unit, setUnit] = useState("g");
    const [editingId, setEditingId] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
    };

    const loadIngredients = async () => {
        const res = await fetch(API_URL, { headers });
        if (res.ok) setIngredients(await res.json());
    };

    useEffect(() => {
        loadIngredients();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const url = editingId ? `${API_URL}/${editingId}` : API_URL;
        const method = editingId ? "PUT" : "POST";

        const res = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({ name, unit }),
        });

        if (res.ok) {
            setName("");
            setUnit("g");
            setEditingId(null);
            loadIngredients();
        }
    };

    const startEdit = (ing) => {
        setEditingId(ing.id);
        setName(ing.name);
        setUnit(ing.unit);
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        const res = await fetch(`${API_URL}/${deleteTarget.id}`, {
            method: "DELETE",
            headers,
        });
        setDeleteTarget(null);
        if (res.ok) loadIngredients();
    };

    return (
        <div style={{ maxWidth: "600px", margin: "30px auto" }}>
            <h2>Catalogue des ingrédients</h2>

            {isAdmin && (
                <form onSubmit={handleSubmit} style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
                    <input
                        type="text"
                        placeholder="Nom de l'ingrédient"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                    <select value={unit} onChange={(e) => setUnit(e.target.value)}>
                        {UNITS.map((u) => (
                            <option key={u} value={u}>{u}</option>
                        ))}
                    </select>
                    <button type="submit">{editingId ? "Modifier" : "Ajouter"}</button>
                    {editingId && (
                        <button type="button" onClick={() => { setEditingId(null); setName(""); setUnit("g"); }}>
                            Annuler
                        </button>
                    )}
                </form>
            )}

            <ul style={{ listStyle: "none", padding: 0 }}>
                {ingredients.map((ing) => (
                    <li
                        key={ing.id}
                        style={{
                            display: "flex", justifyContent: "space-between", alignItems: "center",
                            padding: "8px 0", borderBottom: "1px solid #eee"
                        }}
                    >
                        <span><strong>{ing.name}</strong> ({ing.unit})</span>
                        {isAdmin && (
                            <div style={{ display: "flex", gap: "6px" }}>
                                <button onClick={() => startEdit(ing)}>Modifier</button>
                                <button onClick={() => setDeleteTarget(ing)}>Supprimer</button>
                            </div>
                        )}
                    </li>
                ))}
            </ul>

            <ConfirmModal
                open={!!deleteTarget}
                message={`Supprimer l'ingrédient "${deleteTarget?.name}" ?`}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}