import express from "express";
import cors from "cors";
import crypto from "crypto";
import {
  sequelize,
  Category,
  Color,
  Product,
  User,
  Order,
  OrderItem,
} from "./database/index.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  })
);
app.use(express.json());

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

function splitFullName(fullName) {
  const parts = String(fullName || "").trim().split(/\s+/).filter(Boolean);
  const firstName = parts[0] || "Usuario";
  const lastName = parts.slice(1).join(" ") || "-";
  return { firstName, lastName };
}

function formatUserResponse(user) {
  const fullName = [user.firstName, user.lastName].filter((p) => p && p !== "-").join(" ");
  return {
    id: user.id,
    name: fullName,
    email: user.email,
    role: user.role,
  };
}

app.get("/", (_req, res) => {
  res.json({ ok: true, service: "DH Venture Capitals API" });
});

app.get("/api/health", async (_req, res) => {
  try {
    await sequelize.authenticate();
    const productsCount = await Product.count();
    res.json({ ok: true, db: "connected", productsCount });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

app.get("/api/products", async (_req, res) => {
  try {
    const products = await Product.findAll({
      include: [
        { model: Category, as: "category", attributes: ["id", "name", "description"] },
        { model: Color, as: "colors", attributes: ["id", "name"], through: { attributes: [] } },
      ],
      order: [["id", "ASC"]],
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener productos.", details: error.message });
  }
});

app.get("/api/orders", async (_req, res) => {
  try {
    const orders = await Order.findAll({
      include: [
        { model: User, as: "user", attributes: ["id", "firstName", "lastName", "email"] },
        {
          model: OrderItem,
          as: "items",
          include: [{ model: Product, as: "product", attributes: ["id", "sku", "name"] }],
        },
      ],
      order: [["id", "DESC"]],
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener órdenes.", details: error.message });
  }
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const name = String(req.body?.name || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (name.length < 2 || !email.includes("@") || password.length < 6) {
      return res.status(400).json({
        error: "Completá nombre, un correo válido y una contraseña de al menos 6 caracteres.",
      });
    }

    const exists = await User.findOne({ where: { email } });
    if (exists) {
      return res.status(409).json({ error: "Ya existe una cuenta con ese correo." });
    }

    const { firstName, lastName } = splitFullName(name);
    const newUser = await User.create({
      firstName,
      lastName,
      email,
      passwordHash: hashPassword(password),
      role: "customer",
    });

    return res.status(201).json({ user: formatUserResponse(newUser) });
  } catch (error) {
    res.status(500).json({ error: "Error al registrar usuario.", details: error.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    const found = await User.findOne({ where: { email } });
    if (!found || !verifyPassword(password, found.passwordHash)) {
      return res.status(401).json({ error: "Correo o contraseña incorrectos." });
    }

    return res.json({ user: formatUserResponse(found) });
  } catch (error) {
    res.status(500).json({ error: "Error al iniciar sesión.", details: error.message });
  }
});

app.post("/api/auth/reset-password", async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const newPassword = String(req.body?.newPassword ?? req.body?.password ?? "");

    if (!email.includes("@") || newPassword.length < 6) {
      return res.status(400).json({
        error: "Ingresá un correo válido y una contraseña de al menos 6 caracteres.",
      });
    }

    const found = await User.findOne({ where: { email } });
    if (!found) {
      return res.status(404).json({ error: "No encontramos una cuenta con ese correo." });
    }

    found.passwordHash = hashPassword(newPassword);
    await found.save();

    return res.json({
      ok: true,
      message: "Contraseña actualizada con éxito. Ya podés iniciar sesión.",
    });
  } catch (error) {
    res.status(500).json({ error: "Error al restablecer la contraseña.", details: error.message });
  }
});

app.post("/api/orders", async (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : [];
  const customerEmail = req.body?.customerEmail
    ? String(req.body.customerEmail).trim().toLowerCase()
    : null;

  if (items.length === 0) {
    return res.status(400).json({ error: "El carrito está vacío." });
  }

  const tx = await sequelize.transaction();
  try {
    let userId = null;
    if (customerEmail) {
      const user = await User.findOne({ where: { email: customerEmail }, transaction: tx });
      if (user) userId = user.id;
    }

    let totalAmount = 0;
    const normalizedItems = [];

    for (const item of items) {
      const productId = Number(item?.productId ?? item?.id);
      const quantity = Number(item?.quantity);

      if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(quantity) || quantity <= 0) {
        await tx.rollback();
        return res.status(400).json({
          error: "Cada item debe incluir productId y quantity enteros mayores a 0.",
        });
      }

      const dbProduct = await Product.findByPk(productId, {
        transaction: tx,
        lock: tx.LOCK.UPDATE,
      });

      if (!dbProduct) {
        await tx.rollback();
        return res.status(404).json({
          error: `Producto no encontrado (id: ${productId}).`,
        });
      }

      if (dbProduct.stock < quantity) {
        await tx.rollback();
        return res.status(400).json({
          error: `Stock insuficiente para ${dbProduct.sku} (disponible: ${dbProduct.stock}, solicitado: ${quantity}).`,
        });
      }

      await dbProduct.decrement("stock", { by: quantity, transaction: tx });

      const unitPrice = Number(dbProduct.price);
      totalAmount += unitPrice * quantity;

      normalizedItems.push({
        productId: dbProduct.id,
        quantity,
        unitPrice: unitPrice.toFixed(2),
      });
    }

    const orderCode = `DH-${Date.now()}`;
    const order = await Order.create(
      {
        orderCode,
        userId,
        status: "recibido",
        totalAmount: totalAmount.toFixed(2),
      },
      { transaction: tx }
    );

    await OrderItem.bulkCreate(
      normalizedItems.map((i) => ({
        orderId: order.id,
        productId: i.productId,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
      { transaction: tx }
    );

    await tx.commit();

    return res.status(201).json({
      orderId: order.orderCode,
      id: order.id,
      customerEmail,
      status: order.status,
      totalAmount: order.totalAmount,
      items: normalizedItems.map(({ productId, quantity }) => ({ productId, quantity })),
    });
  } catch (error) {
    if (!tx.finished) {
      await tx.rollback();
    }
    return res.status(500).json({ error: "Error al crear la orden.", details: error.message });
  }
});

async function startServer() {
  try {
    await sequelize.authenticate();
    const productsCount = await Product.count();
    console.log(`MySQL conectado con Sequelize. Productos en DB: ${productsCount}`);

    app.listen(PORT, () => {
      console.log(`API DH Venture Capitals en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Error conectando a MySQL:", error.message);
    process.exit(1);
  }
}

startServer();
