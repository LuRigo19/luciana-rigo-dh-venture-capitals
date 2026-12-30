import { Sequelize, DataTypes } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

export const sequelize = new Sequelize(
  process.env.DB_NAME || "dh_venture_capitals",
  process.env.DB_USER || "root",
  process.env.DB_PASSWORD || "",
  {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    dialect: "mysql",
    logging: false,
    define: {
      underscored: true,
      timestamps: true,
    },
  }
);

export const Category = sequelize.define(
  "Category",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(80), allowNull: false, unique: true },
    description: { type: DataTypes.STRING(255), allowNull: true },
  },
  { tableName: "categories" }
);

export const Color = sequelize.define(
  "Color",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(40), allowNull: false, unique: true },
  },
  { tableName: "colors", updatedAt: false }
);

export const Product = sequelize.define(
  "Product",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    sku: { type: DataTypes.STRING(40), allowNull: false, unique: true },
    name: { type: DataTypes.STRING(140), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    imageUrl: { type: DataTypes.STRING(255), allowNull: true, field: "image_url" },
    price: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
    stock: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    rating: { type: DataTypes.DECIMAL(2, 1), allowNull: false, defaultValue: 0 },
    reviewsCount: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 0,
      field: "reviews_count",
    },
    categoryId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "category_id",
    },
  },
  { tableName: "products" }
);

export const ProductColor = sequelize.define(
  "ProductColor",
  {
    productId: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      field: "product_id",
    },
    colorId: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      field: "color_id",
    },
  },
  { tableName: "product_colors", timestamps: false }
);

export const User = sequelize.define(
  "User",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    firstName: { type: DataTypes.STRING(80), allowNull: false, field: "first_name" },
    lastName: { type: DataTypes.STRING(80), allowNull: false, field: "last_name" },
    email: { type: DataTypes.STRING(160), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING(255), allowNull: false, field: "password_hash" },
    role: {
      type: DataTypes.ENUM("customer", "admin"),
      allowNull: false,
      defaultValue: "customer",
    },
    avatarUrl: { type: DataTypes.STRING(255), allowNull: true, field: "avatar_url" },
  },
  { tableName: "users" }
);

export const Order = sequelize.define(
  "Order",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    orderCode: { type: DataTypes.STRING(40), allowNull: false, unique: true, field: "order_code" },
    userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, field: "user_id" },
    status: {
      type: DataTypes.ENUM("recibido", "preparando", "enviado", "entregado", "cancelado"),
      allowNull: false,
      defaultValue: "recibido",
    },
    totalAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
      field: "total_amount",
    },
  },
  { tableName: "orders", updatedAt: false }
);

export const OrderItem = sequelize.define(
  "OrderItem",
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    orderId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: "order_id" },
    productId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, field: "product_id" },
    quantity: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
    unitPrice: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
      field: "unit_price",
    },
  },
  { tableName: "order_items", timestamps: false }
);

// Asociaciones
Category.hasMany(Product, { foreignKey: "categoryId", as: "products" });
Product.belongsTo(Category, { foreignKey: "categoryId", as: "category" });

Product.belongsToMany(Color, {
  through: ProductColor,
  foreignKey: "productId",
  otherKey: "colorId",
  as: "colors",
});
Color.belongsToMany(Product, {
  through: ProductColor,
  foreignKey: "colorId",
  otherKey: "productId",
  as: "products",
});

User.hasMany(Order, { foreignKey: "userId", as: "orders" });
Order.belongsTo(User, { foreignKey: "userId", as: "user" });

Order.hasMany(OrderItem, { foreignKey: "orderId", as: "items" });
OrderItem.belongsTo(Order, { foreignKey: "orderId", as: "order" });

Product.hasMany(OrderItem, { foreignKey: "productId", as: "orderItems" });
OrderItem.belongsTo(Product, { foreignKey: "productId", as: "product" });
