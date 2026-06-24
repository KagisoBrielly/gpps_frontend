import type { Request, Response } from "express";
import { db } from "../lib/db.js";
import { uploadFileToS3, deleteFileFromS3, getPresignedDownloadUrl } from "../services/s3.service.js";
import { ProductType, ProductFormat } from "../validators/enums.js";
import { sendSuccess, sendFail, sendError } from "../utils/response.js";
import { 
  createProduct as createProductService, 
  getProductById as getProductByIdService, 
  deleteProduct as deleteProductService, 
  updateProduct as updateProductService 
} from "../services/product.service.js";

/**
 * Creates a new product and uploads its associated file to SeaweedFS (S3).
 * If the database insert fails, the S3 file is deleted to prevent orphans.
 */
export const createProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, isbn, description, price, type, format, isSubscription, department, category, familyId, editionOrVersion, metadata, stock } = req.body;
    const file = req.file;

    if (!file && type === "DIGITAL") {
      sendFail(res, null, "File is required for digital products", 400);
      return;
    }

    // Resolve department ID
    const deptResult = await db.query('SELECT id FROM inventory.department WHERE name = $1 OR code = $1 LIMIT 1', [department]);
    if (deptResult.rows.length === 0) {
      sendFail(res, null, `Department '${department}' not found`, 400);
      return;
    }
    const departmentId = deptResult.rows[0].id;

    // Resolve category ID
    const catResult = await db.query('SELECT id FROM inventory.category WHERE name = $1 LIMIT 1', [category]);
    if (catResult.rows.length === 0) {
      sendFail(res, null, `Category '${category}' not found`, 400);
      return;
    }
    const categoryId = catResult.rows[0].id;

    let fileKey: string | undefined;

    // 1. Upload to Object Store first if file is provided
    if (file) {
      try {
        fileKey = await uploadFileToS3(file.buffer, file.originalname, file.mimetype);
      } catch (uploadError) {
        console.error("S3 Upload Error:", uploadError);
        sendError(res, "Failed to upload file to Object Store", 500);
        return;
      }
    }

    // 2. Insert record into PostgreSQL as the Source of Truth
    try {
      const newProduct = await createProductService({
        title,
        isbn,
        description,
        price: Number(price),
        type: type as ProductType,
        format: format as ProductFormat,
        isSubscription: isSubscription === "true" || isSubscription === true,
        departmentId,
        categoryId,
        fileKey,
        fileSize: file?.size,
        mimeType: file?.mimetype,
        publicationDate: new Date(),
        familyId,
        editionOrVersion,
        metadata
      });

      // 3. Add initial stock if provided
      if (stock !== undefined && stock !== null) {
        const stockQty = Number(stock);
        if (stockQty > 0) {
          const { addStock } = await import('../services/inventory.service.js');
          await addStock(newProduct.id, stockQty, 'INITIAL_STOCK');
        }
      }

      sendSuccess(res, newProduct, "Product created successfully");
      return;

    } catch (dbError: any) {
      // ROLLBACK: If DB fails (e.g. duplicate ISBN or invalid FK), delete orphaned file from S3
      console.error("Database Insert Error:", dbError);
      if (fileKey) {
        try {
          await deleteFileFromS3(fileKey);
          console.log(`[Rollback] Deleted orphaned file ${fileKey} from S3.`);
        } catch (deleteError) {
          console.error(`[CRITICAL] Failed to delete orphaned S3 file ${fileKey}:`, deleteError);
        }
      }

      sendFail(res, dbError.message, "Failed to save product in database", 400);
      return;
    }

  } catch (error) {
    console.error("Unexpected error creating product:", error);
    sendError(res, "Internal server error", 500);
  }
};

/**
 * Updates an existing product's metadata.
 */
export const updateProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params as { id: string };
    const updated = await updateProductService(id, req.body);
    sendSuccess(res, updated, "Product updated successfully");
  } catch (error: any) {
    console.error("Error updating product:", error);
    sendFail(res, error.message, "Failed to update product", 400);
  }
};

/**
 * Retrieves plural products. Supports filtering by name.
 * Automatically generates pre-signed download URLs for digital products.
 */
export const getProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name } = req.query;

    let query = `SELECT * FROM inventory.product`;
    const values: any[] = [];

    if (name) {
      query += ` WHERE title ILIKE $1`;
      values.push(`%${name}%`);
    }

    const result = await db.query(query, values);
    const products = result.rows;

    // Map over products to inject pre-signed URLs
    const enhancedProducts = await Promise.all(
      products.map(async (product: any) => {
        let downloadUrl = null;
        if (product.file_key) {
          // Generate temporary signed URL valid for 1 hour
          downloadUrl = await getPresignedDownloadUrl(product.file_key, 3600);
        }
        return {
          ...product,
          downloadUrl,
        };
      })
    );

    sendSuccess(res, enhancedProducts, "Products retrieved successfully");
  } catch (error) {
    console.error("Error retrieving products:", error);
    sendError(res, "Internal server error", 500);
  }
};

/**
 * Retrieves a single product by ID.
 * Generates a pre-signed download URL.
 */
export const getProductById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params as { id: string };

    const product = await getProductByIdService(id);

    if (!product) {
      sendFail(res, null, "Product not found", 404);
      return;
    }

    let downloadUrl = null;
    if (product.file_key) {
      downloadUrl = await getPresignedDownloadUrl(product.file_key, 3600);
    }

    sendSuccess(res, {
      ...product,
      downloadUrl,
    }, "Product retrieved successfully");
  } catch (error) {
    console.error("Error retrieving product:", error);
    sendError(res, "Internal server error", 500);
  }
};

/**
 * Deletes a product from the database and removes its file from the Object Store.
 */
export const deleteProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params as { id: string };

    const product = await getProductByIdService(id);
    if (!product) {
      sendFail(res, null, "Product not found", 404);
      return;
    }

    // 1. Delete from DB first
    await deleteProductService(id);

    // 2. Delete from S3
    if (product.file_key) {
      try {
        await deleteFileFromS3(product.file_key);
      } catch (s3Error) {
        console.error(`[Warning] Product deleted from DB, but failed to delete file ${product.file_key} from S3:`, s3Error);
      }
    }

    sendSuccess(res, null, "Product deleted successfully");
  } catch (error) {
    console.error("Error deleting product:", error);
    sendError(res, "Internal server error", 500);
  }
};
