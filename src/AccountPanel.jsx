import { useState } from "react";
import { api, money } from "./api";

export default function AccountPanel({ user, onAuthenticated, onLogout, purchases, onClose }) {
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const account = await api(register ? "/auth/register" : "/auth/login", {
        method: "POST", body: JSON.stringify(fields),
      });
      await onAuthenticated(account);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop">
      <section className="account-panel" role="dialog" aria-modal="true" aria-label="Mi cuenta">
        <button className="modal-close" type="button" aria-label="Cerrar cuenta" onClick={onClose}>×</button>
        {user ? (
          <>
            <h2>Hola, {user.name}</h2>
            <p>{user.email}</p>
            <h3>Mis compras</h3>
            <p>Compras simuladas. Los importes se expresan en pesos mexicanos.</p>
            {purchases.length === 0 ? <p>Aún no has comprado títulos.</p> : (
              <ul className="purchase-list">
                {purchases.map((purchase) => (
                  <li key={purchase.id}>
                    <strong>{purchase.title}</strong>
                    <span>{money(purchase.amountCents)} · {new Date(purchase.purchasedAt).toLocaleString("es-MX")}</span>
                  </li>
                ))}
              </ul>
            )}
            <button className="details-button" disabled={busy} onClick={async () => {
              setBusy(true);
              try { await onLogout(); } catch (failure) { setError(failure.message); }
              finally { setBusy(false); }
            }}>Cerrar sesión</button>
          </>
        ) : (
          <>
            <h2>{register ? "Crea tu cuenta" : "Inicia sesión"}</h2>
            <p>Guarda tus favoritos y consulta tus compras desde tu cuenta.</p>
            <form onSubmit={submit}>
              {register && <label>Nombre<input name="name" autoComplete="name" required maxLength={80} /></label>}
              <label>Correo<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
              <label>Contraseña<input name="password" type="password" autoComplete={register ? "new-password" : "current-password"} required minLength={register ? 8 : 1} maxLength={72} /></label>
              {register && <small>Usa al menos 8 caracteres.</small>}
              <button className="details-button" disabled={busy}>{busy ? "Procesando…" : register ? "Registrarme" : "Entrar"}</button>
            </form>
            <button className="favorite-button" disabled={busy} onClick={() => { setRegister(!register); setError(""); }}>
              {register ? "Ya tengo cuenta" : "Crear una cuenta"}
            </button>
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
    </div>
  );
}
