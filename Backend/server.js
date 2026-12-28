const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const { PRODUCTS } = require("./data/products");

const app = express();
const PORT = process.env.PORT || 4000;

const users = []; // Almacenamiento en memoria para el sprint

function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);
app.use(express.json());

app.get("/api/products", (req, res) => {
  const { category, search } = req.query;
  let result = PRODUCTS;

  if (category && category !== "Todos") {
    result = result.filter((p) => p.category === category);
  }
  if (search) {
    const q = search.toLowerCase();
    result = result.filter(
      (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
    );
  }
  res.json(result);
});

app.get("/api/products/:id", (req, res) => {
  const product = PRODUCTS.find((p) => p.id === Number(req.params.id));
  if (!product) return res.status(404).json({ error: "Producto no encontrado" });
  res.json(product);
});

app.post("/api/auth/register", (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  if (name.length < 2 || !email.includes("@") || password.length < 6) {
    return res.status(400).json({ error: "Datos de registro inválidos." });
  }

  const exists = users.some((u) => u.email === email);
  if (exists) {
    return res.status(409).json({ error: "Ya existe una cuenta con ese correo." });
  }

  const newUser = {
    id: users.length + 1,
    name,
    email,
    passwordHash: hashPassword(password),
  };
  users.push(newUser);

  return res.status(201).json({
    user: { id: newUser.id, name: newUser.name, email: newUser.email },
  });
});

app.post("/api/auth/login", (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  const found = users.find(
    (u) => u.email === email && u.passwordHash === hashPassword(password)
  );

  if (!found) {
    return res.status(401).json({ error: "Correo o contraseña incorrectos." });
  }

  return res.json({
    user: { id: found.id, name: found.name, email: found.email },
  });
});

app.post("/api/orders", (req, res) => {
  const { items, customerEmail } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "El carrito está vacío" });
  }
  res.status(201).json({
    orderId: `DH-${Date.now()}`,
    customerEmail: customerEmail || null,
    status: "recibido",
    items,
  });
});

app.get("/", (req, res) => {
  res.json({ ok: true, service: "DH Venture Capitals API" });
});

app.listen(PORT, () => {
  console.log(`API DH Venture Capitals en http://localhost:${PORT}`);
});
