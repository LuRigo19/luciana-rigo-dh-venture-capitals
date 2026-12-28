import express from "express";
import cors from "cors";
import crypto from "crypto";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  })
);
app.use(express.json());

// Almacenamiento en memoria para prototipo
const users = [];

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

const products = [
  {
    id: 1,
    sku: "DH-VC-001",
    name: "Kit Contenedor Logístico Reforzado",
    price: 45000,
    stock: 12,
  },
  {
    id: 2,
    sku: "DH-VC-002",
    name: "Lector de Códigos Industrial Wireless",
    price: 82000,
    stock: 7,
  },
  {
    id: 3,
    sku: "DH-VC-003",
    name: "Pack Etiquetas Térmicas Alta Adherencia",
    price: 19500,
    stock: 25,
  },
];

app.get("/", (req, res) => {
  res.json({ ok: true, service: "DH Venture Capitals API" });
});

app.get("/api/products", (req, res) => {
  res.json(products);
});

app.post("/api/auth/register", (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  if (name.length < 2 || !email.includes("@") || password.length < 6) {
    return res.status(400).json({
      error: "Completá nombre, un correo válido y una contraseña de al menos 6 caracteres.",
    });
  }

  const exists = users.some((u) => u.email === email);
  if (exists) {
    return res.status(409).json({ error: "Ya existe una cuenta con ese correo." });
  }

  const newUser = {
    id: `USR-${Date.now()}`,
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

  const found = users.find((u) => u.email === email);
  if (!found || !verifyPassword(password, found.passwordHash)) {
    return res.status(401).json({ error: "Correo o contraseña incorrectos." });
  }

  return res.json({
    user: { id: found.id, name: found.name, email: found.email },
  });
});

app.post("/api/auth/reset-password", (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const newPassword = String(req.body?.newPassword || "");

  if (!email.includes("@") || newPassword.length < 6) {
    return res.status(400).json({
      error: "Ingresá un correo válido y una contraseña de al menos 6 caracteres.",
    });
  }

  const found = users.find((u) => u.email === email);
  if (!found) {
    return res.status(404).json({ error: "No encontramos una cuenta con ese correo." });
  }

  found.passwordHash = hashPassword(newPassword);
  return res.json({
    ok: true,
    message: "Contraseña actualizada con éxito. Ya podés iniciar sesión.",
  });
});

app.post("/api/orders", (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : [];
  const customerEmail = req.body?.customerEmail || null;

  if (items.length === 0) {
    return res.status(400).json({ error: "El carrito está vacío." });
  }

  res.status(201).json({
    orderId: `DH-${Date.now()}`,
    customerEmail,
    status: "recibido",
    items,
  });
});

app.listen(PORT, () => {
  console.log(`API DH Venture Capitals en http://localhost:${PORT}`);
});
