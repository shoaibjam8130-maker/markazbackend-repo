
import "./config/loadEnv.js";

import express from "express";
import morgan from "morgan";
import cors from "cors";

// Import routes
import productRoutes from "./routes/ProductsRoutes.js";
import categoryRoutes from "./routes/categoriesRoutes.js";
import userRoutes from "./routes/usersroute.js";
import adminRoutes from "./routes/adminroute.js";
import orderRoutes from "./routes/OrderRoutes.js";
import groupRoutes from "./routes/GroupRoutes.js";


// Database and config
import dbConnect from "./config/database.js";

const app = express();

// ==========================================
// SERVER CONFIGURATION
// ==========================================

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || "0.0.0.0";

// ==========================================
// CORS CONFIGURATION
// ==========================================

const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3001",
  process.env.FRONTEND_URL,
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    const isLocalFrontend =
      /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || "");

    if (!origin || allowedOrigins.includes(origin) || isLocalFrontend) {
      return callback(null, true);
    }

    console.error("Blocked CORS origin:", origin);

    return callback(
      new Error(`CORS blocked this origin: ${origin}`)
    );
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "Accept",
  ],
};

app.use(cors(corsOptions));

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Markaz API is running",
    port: PORT,
  });
});

// ==========================================
// API ROUTES
// ==========================================

app.use("/api/products", productRoutes);

app.use("/api/categories", categoryRoutes);

app.use("/api/users", userRoutes);

app.use("/api/admins", adminRoutes);

app.use("/api/orders", orderRoutes);

app.use("/api/groups", groupRoutes);



// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((err, req, res, next) => {
  console.error("SERVER ERROR:", err.message);

  if (err.message?.startsWith("CORS blocked")) {
    return res.status(403).json({
      success: false,
      message: err.message,
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// ==========================================
// START SERVER
// ==========================================

async function startServer() {
  try {
    console.log("Connecting to MongoDB...");

    await dbConnect();

    app.listen(PORT, HOST, () => {
      console.log("----------------------------------");
      console.log("MARKAZ BACKEND STARTED");
      console.log("----------------------------------");
      console.log(`Backend URL: http://127.0.0.1:${PORT}`);
      console.log(`Health URL: http://127.0.0.1:${PORT}/`);
      console.log(`Products API: http://127.0.0.1:${PORT}/api/products`);
      console.log(`Admin API: http://127.0.0.1:${PORT}/api/admins`);
      console.log("Allowed frontend origins:", allowedOrigins);
      console.log("----------------------------------");
    });

  } catch (error) {
    console.error("Failed to start backend:", error);
    process.exit(1);
  }
}

startServer();
