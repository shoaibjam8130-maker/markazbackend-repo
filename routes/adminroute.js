import express from "express";

import {
  SignUpAdmin,
  LogInAdmin,
  getAdminById,
  resetPassworddAdmin,
  getAllAdmin,
  updateAdmin,
  deleteAdminById,
} from "../controllers/adminController.js";

import verifyToken, {
  verifyAdmin,
} from "../middleware/auth.js";

const router = express.Router();

// Public routes
router.post("/signupAdmin", SignUpAdmin);
router.post("/LogInAdmin", LogInAdmin);

// Protected routes: Admin authentication required
router.put(
  "/resetPasswordAdmin",
  verifyToken,
  verifyAdmin,
  resetPassworddAdmin
);

router.get(
  "/:id",
  verifyToken,
  verifyAdmin,
  getAdminById
);

router.get(
  "/",
  verifyToken,
  verifyAdmin,
  getAllAdmin
);


router.put(
  "/updateAdmin/:id",
  verifyToken,
  verifyAdmin,
  updateAdmin
);

router.delete(
  "/deleteAdmin/:id",
  verifyToken,
  verifyAdmin,
  deleteAdminById
);

export default router;