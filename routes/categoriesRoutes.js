import express from "express";
import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategoryById,
} from "../controllers/categoriesController.js";

// ✅ FIXED: relative path (Express compatible)
import verifyToken, { verifyAdmin } from "../middleware/auth.js";

const router = express.Router();

/**
 * ============================
 * PUBLIC ROUTES
 * ============================
 */
router.get("/", getAllCategories);
router.get("/:id", getCategoryById);

/**
 * ============================
 * ADMIN ROUTES
 * ============================
 */
router.post("/createCategory", verifyToken, verifyAdmin, createCategory);
router.put("/:id", verifyToken, verifyAdmin, updateCategory);
router.delete("/:id", verifyToken, verifyAdmin, deleteCategoryById);

export default router;
