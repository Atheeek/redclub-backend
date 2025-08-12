require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

// --- Middleware ---
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// --- Eagerly Load All Models ---
// By requiring them here, we ensure Mongoose registers all schemas before any routes are used.
require("./models/branch.model");
require("./models/user.model");
require("./models/productStyle.model");
require("./models/inventoryItem.model");

// --- Database Connection ---
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected successfully."))
  .catch((err) => console.error("MongoDB connection error:", err));

// --- API Routes ---
// These must be required AFTER the models are loaded.
const authRoutes = require("./routes/auth.routes");
const inventoryRoutes = require("./routes/inventory.routes");
const productStyleRoutes = require("./routes/productStyle.routes");
const publicRoutes = require("./routes/public.routes"); // 1. IMPORT

// You will also create and import routes for ProductStyles, Branches, and Bookings later

app.use("/api/auth", authRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/styles", productStyleRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/public", publicRoutes); // 2. USE the new routes


// --- Start Server ---
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
