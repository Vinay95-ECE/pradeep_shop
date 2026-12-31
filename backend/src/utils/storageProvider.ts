// src/utils/storageProvider.ts

/**
 * StorageProvider abstraction for handling public (Cloudinary) and private (S3) uploads.
 * This allows the rest of the codebase to remain agnostic of the underlying storage service.
 */
export interface UploadResult {
  publicId: string;
  secureUrl: string;
  resourceType: string;
  format: string;
  width?: number;
  height?: number;
  size?: number;
}

export interface IStorageProvider {
  /**
   * Upload a file that will be publicly accessible (e.g., medicine images, banners).
   * Returns a standard UploadResult.
   */
  uploadPublic(fileBuffer: Buffer, folder: string, fileName?: string): Promise<UploadResult>;

  /**
   * Upload a file that must remain private (e.g., prescriptions, pathology reports).
   * Returns the S3 object key and bucket name.
   */
  uploadPrivate(
    fileBuffer: Buffer,
    folder: string,
    fileName: string,
    mimeType: string
  ): Promise<{ key: string; bucket: string }>;
}

// Concrete implementations --------------------------------------------------

import { uploadToCloudinary } from './cloudinary.util';
import { uploadPrivateDocument } from './s3.util';

export class CloudinaryProvider implements IStorageProvider {
  async uploadPublic(fileBuffer: Buffer, folder: string, fileName?: string) {
    return uploadToCloudinary(fileBuffer, folder, fileName);
  }

  // For private uploads we fallback to S3 – Cloudinary does not store private files.
  async uploadPrivate(
    fileBuffer: Buffer,
    folder: string,
    fileName: string,
    mimeType: string
  ) {
    const key = `${folder}/${fileName}`;
    const result = await uploadPrivateDocument(key, fileBuffer, mimeType);
    return result; // { key, bucket }
  }
}

export class S3Provider implements IStorageProvider {
  async uploadPublic(_: Buffer, __: string, ___?: string): Promise<UploadResult> {
    throw new Error('Public uploads should use CloudinaryProvider');
  }

  async uploadPrivate(
    fileBuffer: Buffer,
    folder: string,
    fileName: string,
    mimeType: string
  ) {
    const key = `${folder}/${fileName}`;
    const result = await uploadPrivateDocument(key, fileBuffer, mimeType);
    return result;
  }
}

// Export a singleton that the rest of the code can import.
export const storageProvider = new CloudinaryProvider();
