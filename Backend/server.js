const express = require("express");
const cors = require("cors");
const { PRODUCTS } = require("./data/products");

const app = express();
const PORT = process.env.PORT || 4000;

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
