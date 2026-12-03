import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_URL = "http://localhost:3000/api";

export default function LoginPage() {
    const [isRegister, setIsRegister] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [info, setInfo] = useState("");

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setInfo("");

        const endpoint = isRegister ? "/register" : "/login";
        const res = await fetch(`${API_URL}${endpoint}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password }),
        });

        if (!res.ok) {
            setError(isRegister ? "Nom d'utilisateur déjà pris ou invalide" : "Identifiants incorrects");
            return;
        }

        if (isRegister) {
            setIsRegister(false);
            setInfo("Compte créé ! Tu peux maintenant te connecter.");
            return;
        }

        const data = await res.json();
        login(data.token);
        navigate("/ingredients");
    };

    return (
        <div style={{ maxWidth: "360px", margin: "60px auto" }}>
            <h2>{isRegister ? "Inscription" : "Connexion"}</h2>

            {error && <p style={{ color: "red" }}>{error}</p>}
            {info && <p style={{ color: "green" }}>{info}</p>}

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <input
                    type="text"
                    placeholder="Nom d'utilisateur"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                />
                <input
                    type="password"
                    placeholder="Mot de passe"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <button type="submit">{isRegister ? "Créer un compte" : "Se connecter"}</button>
            </form>

            <button
                type="button"
                onClick={() => { setIsRegister(!isRegister); setError(""); setInfo(""); }}
                style={{ marginTop: "12px" }}
            >
                {isRegister ? "Déjà un compte ? Se connecter" : "Pas de compte ? S'inscrire"}
            </button>
        </div>
    );
}