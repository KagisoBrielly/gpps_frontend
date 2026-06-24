import { Router } from "express";
import { getAllInventory, addStock, getInventoryLevel } from "../controllers/inventory.controller.js";

const router = Router();

// GET /api/inventory — paginated list of all products with stock levels
router.get("/", getAllInventory);

// POST /api/inventory/add-stock
router.post("/add-stock", addStock);

// GET /api/inventory/:productId — single product stock level
router.get("/:productId", getInventoryLevel);

export default router;
