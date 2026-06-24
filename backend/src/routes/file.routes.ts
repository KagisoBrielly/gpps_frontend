import { Router } from 'express';
import multer from 'multer';
import { handleUploadFile, handleGetDownloadUrl, handleDeleteFile } from '@src/controllers/file.controller.js';
import { isAuthenticated, hasRole } from '@src/middlewares/auth.middleware.js';

const router: import('express').Router = Router();

// Configure multer for memory storage (we will stream the buffer directly to S3)
const upload = multer({ storage: multer.memoryStorage() });

// All file routes require authentication
router.use(isAuthenticated);

// Upload a new file (Admin / Ministry Publishers only)
router.post('/upload', hasRole(['ADMIN', 'MINISTRY_PUBLISHER', 'LIBRARIAN']), upload.single('file'), handleUploadFile);

// Get a secure download URL for a file
router.get('/:productId/download', handleGetDownloadUrl);

// Delete a file
router.delete('/:productId', hasRole(['ADMIN', 'MINISTRY_PUBLISHER']), handleDeleteFile);

export default router;
