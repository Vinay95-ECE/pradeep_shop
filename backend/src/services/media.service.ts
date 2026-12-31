import { uploadToCloudinary, deleteFromCloudinary, CloudinaryUploadResult } from '../utils/cloudinary.util';
import { uploadPrivateDocument, getSignedPrivateUrl, deletePrivateDocument } from '../utils/s3.util';
import { BadRequestError } from '../errors/AppError';

export class MediaService {
  async uploadPublicImage(fileBuffer: Buffer, folder: string, filename?: string): Promise<CloudinaryUploadResult> {
    if (!fileBuffer || fileBuffer.length === 0) {
      throw new BadRequestError('Empty file provided');
    }
    return uploadToCloudinary(fileBuffer, folder, filename);
  }

  async deletePublicImage(publicId: string): Promise<void> {
    return deleteFromCloudinary(publicId);
  }

  async uploadPrivateMedicalDoc(key: string, fileBuffer: Buffer, contentType: string) {
    if (!fileBuffer || fileBuffer.length === 0) {
      throw new BadRequestError('Empty medical document file');
    }
    return uploadPrivateDocument(key, fileBuffer, contentType);
  }

  async getSignedDocUrl(key: string, ttlSeconds: number = 900) {
    return getSignedPrivateUrl(key, ttlSeconds);
  }

  async deletePrivateDoc(key: string) {
    return deletePrivateDocument(key);
  }
}

export const mediaService = new MediaService();
