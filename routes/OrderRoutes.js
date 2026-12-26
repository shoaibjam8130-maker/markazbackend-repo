
import express from "express";

import {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  updatePaymentStatus,
  deleteOrder,
} from "../controllers/OrderController.js";
import verifyToken, { verifyAdmin } from "../middleware/auth.js";

const router = express.Router();

// Create new order
router.post("/createOrder",verifyToken, createOrder);

// Get all orders
router.get("/", getAllOrders);

// Get single order
router.get("/:id", getOrderById);

// Update order status
router.patch("/:id/status", updateOrderStatus);

// Update payment status
router.patch("/:id/payment", updatePaymentStatus);

// Delete order
router.delete("/:id", deleteOrder);

export default router;
