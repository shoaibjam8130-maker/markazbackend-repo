import express from "express";
import verifyToken, { verifyAdmin } from "../middleware/auth.js";
import validateId from "../middleware/validateId.js";
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProductById,
} from "../controllers/productController.js";

import uploadFile from "../utill/uploadFile.js";

const router = express.Router();

router.get("/",getAllProducts);
router.get("/getProductById/:id", verifyToken,verifyAdmin, validateId, getProductById);
router.post("/createProduct", verifyToken, verifyAdmin, uploadFile("image"), createProduct);
router.put("/updateProduct/:id", verifyToken, verifyAdmin, validateId, uploadFile("image"), updateProduct);
router.delete("/deleteProduct/:id", verifyToken, verifyAdmin, validateId, deleteProductById);

export default router;
