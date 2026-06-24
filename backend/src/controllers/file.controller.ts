import type { Request, Response } from 'express';
import { sendSuccess, sendFail, sendError } from '@src/utils/response.js';
import * as s3Service from '@src/services/s3.service.js';
import * as productService from '@src/services/product.service.js';

export const handleUploadFile = async (req: Request, res: Response): Promise<void> => {
    try {
        const { productId } = req.body;
        
        if (!productId) {
            sendFail(res, null, "productId is required", 400);
            return;
        }

        const file = req.file;
        if (!file) {
            sendFail(res, null, "No file uploaded", 400);
            return;
        }

        const product = await productService.getProductById(productId);
        if (!product) {
            sendFail(res, null, "Product not found", 404);
            return;
        }

        // Upload to SeaweedFS using S3 service
        const fileKey = await s3Service.uploadFileToS3(file.buffer, file.originalname, file.mimetype);

        // Update product record with new file details
        const updatedProduct = await productService.updateProduct(productId, {
            fileKey,
            fileSize: file.size,
            mimeType: file.mimetype,
            publicationDate: new Date() // Set to current date on upload
        });

        sendSuccess(res, { product: updatedProduct, fileKey }, "File uploaded successfully");
    } catch (error) {
        console.error("File upload error:", error);
        sendError(res, "Failed to upload file");
    }
};

export const handleGetDownloadUrl = async (req: Request, res: Response): Promise<void> => {
    try {
        const productId = req.params.productId as string;
        
        const product = await productService.getProductById(productId);
        if (!product || !product.fileKey) {
            sendFail(res, null, "File not found for this product", 404);
            return;
        }

        // In a real app, validate user permissions here! For now, we assume public or admin.
        const downloadUrl = await s3Service.getPresignedDownloadUrl(product.fileKey, 3600);
        
        sendSuccess(res, { downloadUrl }, "Download URL generated successfully");
    } catch (error) {
        console.error("Generate URL error:", error);
        sendError(res, "Failed to generate download URL");
    }
};

export const handleDeleteFile = async (req: Request, res: Response): Promise<void> => {
    try {
        const productId = req.params.productId as string;

        const product = await productService.getProductById(productId);
        if (!product || !product.fileKey) {
            sendFail(res, null, "File not found for this product", 404);
            return;
        }

        await s3Service.deleteFileFromS3(product.fileKey);

        const updatedProduct = await productService.updateProduct(productId, {
            fileKey: null as any,
            fileSize: null as any,
            mimeType: null as any,
            publicationDate: null as any
        });

        sendSuccess(res, updatedProduct, "File deleted successfully");
    } catch (error) {
        console.error("File delete error:", error);
        sendError(res, "Failed to delete file");
    }
};
