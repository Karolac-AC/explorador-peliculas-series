import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import bcrypt from "bcryptjs";
import { randomBytes, createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { pool, movieColumns } from "./db.js";

export const app = express();
app.disable("x-powered-by");
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      "script-src": ["'self'"],
      "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      "font-src": ["'self'", "https://fonts.gstatic.com"],
      "img-src": ["'self'", "data:"],
      "frame-src": ["https://www.youtube-nocookie.com"],
      "upgrade-insecure-requests": null,
    },
  },
}));
app.use(express.json({ limit: "16kb" }));
app.use(cookieParser());
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  const site = req.get("sec-fetch-site");
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && site === "cross-site") {
    return res.status(403).json({ error: "Solicitud de otro sitio rechazada." });
  }
  next();
});

const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 40,
  message: { error: "Demasiados intentos. Intenta más tarde." } });
const hashToken = (token) => createHash("sha256").update(token).digest("hex");
const cookieOptions = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};
const dummyHash = await bcrypt.hash(randomBytes(24).toString("hex"), 12);

async function createSession(res, user) {
  const token = randomBytes(32).toString("hex");
  await pool.query(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1,$2,now() + interval '7 days')",
    [hashToken(token), user.id],
  );
  res.cookie("nowmovie_session", token, { ...cookieOptions, maxAge: 7 * 86400000 });
}

async function requireUser(req, res, next) {
  const token = req.cookies.nowmovie_session;
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
    return res.status(401).json({ error: "Inicia sesión para continuar." });
  }
  const { rows } = await pool.query(
    `SELECT u.id,u.name,u.email FROM sessions s JOIN users u ON u.id=s.user_id
     WHERE s.token_hash=$1 AND s.expires_at > now()`, [hashToken(token)],
  );
  if (!rows[0]) return res.status(401).json({ error: "Tu sesión terminó. Inicia sesión." });
  req.user = rows[0];
  next();
}

function validId(value) {
  const scalar = typeof value === "string" ||
    (typeof value === "number" && Number.isSafeInteger(value));
  return scalar && /^\d{1,9}$/.test(String(value)) && Number(value) > 0;
}

app.get("/api/health", async (req, res) => {
  await pool.query("SELECT 1");
  res.json({ ok: true });
});

app.post("/api/auth/register", authLimit, async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (typeof name !== "string" || !name.trim() || name.trim().length > 80 ||
      typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ error: "Indica un nombre, un correo válido y una contraseña de 8 a 72 bytes." });
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const { rows } = await pool.query(
    `INSERT INTO users (name,email,password_hash) VALUES ($1,$2,$3)
     ON CONFLICT (email) DO NOTHING RETURNING id,name,email`,
    [name.trim(), email.trim().toLowerCase(), passwordHash],
  );
  if (!rows[0]) return res.status(409).json({ error: "Ese correo ya está registrado." });
  await createSession(res, rows[0]);
  res.status(201).json(rows[0]);
});

app.post("/api/auth/login", authLimit, async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || email.length > 254 || typeof password !== "string" || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ error: "Revisa el correo y la contraseña." });
  }
  const { rows } = await pool.query("SELECT * FROM users WHERE email=$1", [email.trim().toLowerCase()]);
  const matches = await bcrypt.compare(password, rows[0]?.password_hash ?? dummyHash);
  if (!matches || !rows[0]) return res.status(401).json({ error: "Correo o contraseña incorrectos." });
  const { id, name } = rows[0];
  const user = { id, name, email: rows[0].email };
  await createSession(res, user);
  res.json(user);
});

app.get("/api/auth/me", requireUser, (req, res) => res.json(req.user));
app.post("/api/auth/logout", async (req, res) => {
  const token = req.cookies.nowmovie_session;
  if (typeof token === "string") {
    await pool.query("DELETE FROM sessions WHERE token_hash=$1", [hashToken(token)]);
  }
  res.clearCookie("nowmovie_session", cookieOptions);
  res.sendStatus(204);
});

app.get("/api/movies", async (req, res) => {
  const { search = "", genre = "", type = "" } = req.query;
  if ([search, genre, type].some((value) => typeof value !== "string" || value.length > 200)) {
    return res.status(400).json({ error: "Filtros inválidos." });
  }
  const { rows } = await pool.query(
    `SELECT ${movieColumns} FROM movies WHERE
     ($1='' OR position(lower($1) in lower(title)) > 0)
     AND ($2='' OR genre=$2) AND ($3='' OR type=$3) ORDER BY id`,
    [search.trim(), genre, type],
  );
  res.json(rows);
});
app.get("/api/movies/:id", async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: "Título inválido." });
  const { rows } = await pool.query(`SELECT ${movieColumns} FROM movies WHERE id=$1`, [req.params.id]);
  if (!rows[0]) return res.status(404).json({ error: "Título no encontrado." });
  res.json(rows[0]);
});

app.get("/api/favorites", requireUser, async (req, res) => {
  const { rows } = await pool.query("SELECT movie_id FROM favorites WHERE user_id=$1 ORDER BY movie_id", [req.user.id]);
  res.json(rows.map((row) => row.movie_id));
});
app.put("/api/favorites/:id", requireUser, async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: "Título inválido." });
  const movie = await pool.query("SELECT id FROM movies WHERE id=$1", [req.params.id]);
  if (!movie.rowCount) return res.status(404).json({ error: "Título no encontrado." });
  await pool.query("INSERT INTO favorites (user_id,movie_id) VALUES ($1,$2) ON CONFLICT DO NOTHING", [req.user.id, req.params.id]);
  res.sendStatus(204);
});
app.delete("/api/favorites/:id", requireUser, async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: "Título inválido." });
  await pool.query("DELETE FROM favorites WHERE user_id=$1 AND movie_id=$2", [req.user.id, req.params.id]);
  res.sendStatus(204);
});
app.get("/api/purchases", requireUser, async (req, res) => {
  const { rows } = await pool.query(
    `SELECT p.id, p.movie_id AS "movieId", m.title, p.amount_cents AS "amountCents",
     p.purchased_at AS "purchasedAt" FROM purchases p JOIN movies m ON m.id=p.movie_id
     WHERE p.user_id=$1 ORDER BY p.purchased_at DESC,p.id DESC`, [req.user.id],
  );
  res.json(rows);
});
app.post("/api/purchases", requireUser, async (req, res) => {
  const { movieId } = req.body ?? {};
  if (!validId(movieId)) return res.status(400).json({ error: "Título inválido." });
  // Precio leído de PostgreSQL. La restricción UNIQUE evita compras repetidas incluso al reintentar.
  const result = await pool.query(
    `INSERT INTO purchases (user_id,movie_id,amount_cents)
     SELECT $1,id,price_cents FROM movies WHERE id=$2
     ON CONFLICT (user_id,movie_id) DO NOTHING RETURNING id`, [req.user.id, movieId],
  );
  if (!result.rowCount) {
    const movie = await pool.query("SELECT id FROM movies WHERE id=$1", [movieId]);
    return res.status(movie.rowCount ? 409 : 404).json({
      error: movie.rowCount ? "Este título ya está en tus compras." : "Título no encontrado.",
    });
  }
  res.status(201).json({ id: result.rows[0].id });
});

app.use("/api", (req, res) => res.status(404).json({ error: "Ruta no encontrada." }));
app.use(express.static(fileURLToPath(new URL("../dist", import.meta.url))));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === "entity.parse.failed") return res.status(400).json({ error: "JSON inválido." });
  if (error.type === "entity.too.large") return res.status(413).json({ error: "Solicitud demasiado grande." });
  console.error("Error del servidor", error.code ?? error.message);
  res.status(500).json({ error: "No se pudo completar la operación. Intenta nuevamente." });
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await pool.query("SELECT 1 FROM movies LIMIT 1");
  app.listen(Number(process.env.PORT ?? 3001), "127.0.0.1", () => {
    console.log(`Now Movie disponible en http://localhost:${process.env.PORT ?? 3001}`);
  });
}
