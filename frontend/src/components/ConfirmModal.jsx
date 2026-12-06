export default function ConfirmModal({ open, message, onConfirm, onCancel }) {
    if (!open) return null;

    return (
        <div style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)",
            display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000
        }}>
            <div style={{
                background: "#fff", color: "#000", padding: "20px",
                borderRadius: "8px", maxWidth: "360px", width: "90%"
            }}>
                <p>{message}</p>
                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "16px" }}>
                    <button type="button" onClick={onCancel}>Annuler</button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        style={{ background: "#dc2626", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "4px", cursor: "pointer" }}
                    >
                        Confirmer
                    </button>
                </div>
            </div>
        </div>
    );
}