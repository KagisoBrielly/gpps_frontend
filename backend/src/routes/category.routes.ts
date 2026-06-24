import { Router } from "express";
import { validateRequest } from "@src/middlewares/validateRequest.js";
import { 
    createCategorySchema, 
    updateCategorySchema, 
    getCategorySchema 
} from "@src/validators/index.js";
import { 
    handleCreateCategory, 
    handleGetCategories, 
    handleGetCategoryById, 
    handleUpdateCategory, 
    handleDeleteCategory 
} from "@src/controllers/category.controllers.js";

const router: import('express').Router = Router();

router.post("/", validateRequest(createCategorySchema), handleCreateCategory);
router.get("/", handleGetCategories);
router.get("/:id", validateRequest(getCategorySchema), handleGetCategoryById);
router.put("/:id", validateRequest(updateCategorySchema), handleUpdateCategory);
router.delete("/:id", validateRequest(getCategorySchema), handleDeleteCategory);

export default router;
