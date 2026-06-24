import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand, CreateBucketCommand, HeadBucketCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import crypto from "crypto";

// Configure S3 Client to connect to SeaweedFS
const s3Client = new S3Client({
  region: process.env.AWS_REGION || "us-east-1",
  endpoint: process.env.S3_ENDPOINT || "http://localhost:8333",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "some_access_key",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "some_secret_key",
  },
  forcePathStyle: true, // Required for S3 compatible services like SeaweedFS
});

export const DEFAULT_BUCKET = "bookshop-files";

/**
 * Initializes the default bucket in SeaweedFS.
 * Should be called once on application startup.
 */
export const initS3Bucket = async () => {
  try {
    await s3Client.send(new HeadBucketCommand({ Bucket: DEFAULT_BUCKET }));
    console.log(`[S3] Bucket '${DEFAULT_BUCKET}' already exists.`);
  } catch (error: any) {
    if (error.$metadata?.httpStatusCode === 404) {
      console.log(`[S3] Bucket '${DEFAULT_BUCKET}' not found. Creating...`);
      try {
        await s3Client.send(new CreateBucketCommand({ Bucket: DEFAULT_BUCKET }));
        console.log(`[S3] Bucket '${DEFAULT_BUCKET}' created successfully.`);
      } catch (createError) {
        console.error(`[S3] Warning: Failed to create bucket '${DEFAULT_BUCKET}'. SeaweedFS might be having issues. Error:`, createError);
      }
    } else {
      console.error("[S3] Warning: Error checking bucket. SeaweedFS might be having issues:", error);
    }
  }
};

/**
 * Uploads a file buffer to SeaweedFS S3 gateway.
 * @param fileBuffer The raw bytes of the file.
 * @param originalName The original filename.
 * @param mimeType The file's MIME type.
 * @returns The unique S3 file key.
 */
export const uploadFileToS3 = async (fileBuffer: Buffer, originalName: string, mimeType: string): Promise<string> => {
  const extension = originalName.split('.').pop() || '';
  const fileKey = `${crypto.randomUUID()}.${extension}`;

  const command = new PutObjectCommand({
    Bucket: DEFAULT_BUCKET,
    Key: fileKey,
    Body: fileBuffer,
    ContentType: mimeType,
  });

  await s3Client.send(command);
  return fileKey;
};

/**
 * Deletes a file from SeaweedFS S3 gateway.
 * @param fileKey The S3 file key.
 */
export const deleteFileFromS3 = async (fileKey: string): Promise<void> => {
  const command = new DeleteObjectCommand({
    Bucket: DEFAULT_BUCKET,
    Key: fileKey,
  });

  await s3Client.send(command);
};

/**
 * Generates a temporary pre-signed URL to securely download/view the file.
 * @param fileKey The S3 file key.
 * @param expiresIn Time in seconds until the URL expires (default 1 hour).
 * @returns The pre-signed URL string.
 */
export const getPresignedDownloadUrl = async (fileKey: string, expiresIn = 3600): Promise<string> => {
  const command = new GetObjectCommand({
    Bucket: DEFAULT_BUCKET,
    Key: fileKey,
  });

  // SeaweedFS supports presigned URLs standard with S3 protocol
  const signedUrl = await getSignedUrl(s3Client, command, { expiresIn });
  return signedUrl;
};
