import { Router } from "express";
import multer from "multer";
import { createProduct, getProducts, getProductById, deleteProduct, updateProduct } from "../controllers/product.controller.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import { createProductSchema, getProductSchema, updateProductSchema } from "@src/validators/index.js";

const router: import('express').Router = Router();

// Configure multer for memory storage (file buffer passed to controller)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB limit
  },
});

router.post("/", upload.single("file"), validateRequest(createProductSchema), createProduct);
router.get("/", getProducts);
router.get("/:id", validateRequest(getProductSchema), getProductById);
router.put("/:id", validateRequest(updateProductSchema), updateProduct);
router.delete("/:id", validateRequest(getProductSchema), deleteProduct);

export default router;
