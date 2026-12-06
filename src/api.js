export async function api(path, options = {}) {
  let response;
  try {
    response = await fetch("/api" + path, {
      credentials: "same-origin",
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("No se pudo conectar con Now Movie. Comprueba que el servidor esté iniciado e intenta nuevamente.");
  }
  const data = response.status === 204 ? null : await response.json();
  if (!response.ok) {
    const error = new Error(data?.error ?? "No se pudo conectar con el servidor.");
    error.status = response.status;
    throw error;
  }
  return data;
}

export const money = (cents) => new Intl.NumberFormat("es-MX", {
  style: "currency", currency: "MXN",
}).format(cents / 100);
