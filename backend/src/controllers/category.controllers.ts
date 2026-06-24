import type { Request, Response } from "express";
import { sendSuccess, sendFail, sendError } from "@src/utils/response.js";
import { 
    createCategory, 
    getAllCategories, 
    getCategoryById, 
    updateCategory, 
    deleteCategory 
} from "@src/services/category.service.js";

export const handleGetCategories = async (req: Request, res: Response): Promise<void> => {
    try {
        const categories = await getAllCategories();
        sendSuccess(res, categories, "Categories retrieved successfully");
    } catch (error) {
        sendError(res, "Failed to retrieve categories");
    }
};

export const handleGetCategoryById = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;
        const category = await getCategoryById(id);
        
        if (!category) {
            sendFail(res, null, "Category not found", 404);
            return;
        }
        
        sendSuccess(res, category, "Category retrieved successfully");
    } catch (error) {
        sendError(res, "Failed to retrieve category");
    }
};

export const handleCreateCategory = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name } = req.body;
        const category = await createCategory(name);
        sendSuccess(res, category, "Category created successfully"); // Note: sendSuccess returns 200, which is standard enough, though 201 is also fine.
    } catch (error: any) {
        if (error.message === 'Category already exists') {
            sendFail(res, null, error.message, 400);
            return;
        }
        sendError(res, "Failed to create category");
    }
};

export const handleUpdateCategory = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;
        const { name } = req.body;

        const updated = await updateCategory(id, name);
        sendSuccess(res, updated, "Category updated successfully");
    } catch (error: any) {
        // Prisma throws specific codes if record not found, but we can catch general errors
        if (error.code === 'P2025') {
            sendFail(res, null, "Category not found", 404);
            return;
        }
        sendError(res, "Failed to update category");
    }
};

export const handleDeleteCategory = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;
        const deleted = await deleteCategory(id);
        sendSuccess(res, deleted, "Category deleted successfully");
    } catch (error: any) {
        if (error.code === 'P2025') {
            sendFail(res, null, "Category not found", 404);
            return;
        }
        sendError(res, "Failed to delete category");
    }
};