import type { Request, Response } from "express";
import { addStock as addStockService, getInventoryLevel as getInventoryLevelService, getAllInventoryLevels, type InventoryQuery } from "../services/inventory.service.js";
import { sendSuccess, sendFail, sendError } from "../utils/response.js";

/**
 * GET /api/inventory
 * Lists all products with their inventory levels.
 * Supports pagination, search, and filtering via query params.
 */
export const getAllInventory = async (req: Request, res: Response): Promise<void> => {
    try {
        const query: InventoryQuery = {
            page: Math.max(1, parseInt(req.query.page as string) || 1),
            limit: Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 10)),
            search: (req.query.search as string)?.trim() || undefined,
            category: (req.query.category as string)?.trim() || undefined,
            family: (req.query.family as string)?.trim() || undefined,
            dateFrom: (req.query.dateFrom as string)?.trim() || undefined,
            dateTo: (req.query.dateTo as string)?.trim() || undefined,
            publishFrom: (req.query.publishFrom as string)?.trim() || undefined,
            publishTo: (req.query.publishTo as string)?.trim() || undefined,
        };

        const result = await getAllInventoryLevels(query);
        sendSuccess(res, result, "Inventory retrieved successfully.");
    } catch (error: any) {
        console.error("Error getting inventory:", error);
        sendError(res, "Internal server error", 500);
    }
};

/**
 * Adds stock to a specific physical product.
 */
export const addStock = async (req: Request, res: Response): Promise<void> => {
    try {
        const { productId, quantity, referenceId } = req.body;
        
        if (!productId || typeof quantity !== 'number' || quantity <= 0) {
            sendFail(res, null, "Invalid request. productId and a positive quantity are required.", 400);
            return;
        }

        const newLevel = await addStockService(productId, quantity, referenceId);
        sendSuccess(res, newLevel, "Stock added successfully.");
    } catch (error: any) {
        console.error("Error adding stock:", error);
        // Error from service logic e.g. "Product not found" or "Cannot add stock to non-physical products"
        sendFail(res, error.message, "Failed to add stock", 400);
    }
};

/**
 * Retrieves the current stock level for a product.
 */
export const getInventoryLevel = async (req: Request, res: Response): Promise<void> => {
    try {
        const productId = req.params.productId as string;
        const level = await getInventoryLevelService(productId);
        
        if (!level) {
            sendFail(res, null, "Inventory level not found for this product.", 404);
            return;
        }

        sendSuccess(res, level, "Inventory level retrieved successfully.");
    } catch (error: any) {
        console.error("Error getting inventory level:", error);
        sendError(res, "Internal server error", 500);
    }
};

