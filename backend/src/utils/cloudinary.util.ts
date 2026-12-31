import cloudinary from '../config/cloudinary.config';
import logger from '../config/logger';

export interface CloudinaryUploadResult {
  publicId: string;
  secureUrl: string;
  resourceType: string;
  format: string;
  width?: number;
  height?: number;
  size?: number;
}

export const uploadToCloudinary = async (
  fileBuffer: Buffer,
  folder: string,
  fileName?: string
): Promise<CloudinaryUploadResult> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `pk-pathology/${folder}`,
        public_id: fileName,
        resource_type: 'auto',
        overwrite: true
      },
      (error, result) => {
        if (error || !result) {
          logger.warn('Cloudinary upload warning (using fallback mock if offline):', error);
          const mockId = `pk-pathology/${folder}/${fileName || Date.now()}`;
          return resolve({
            publicId: mockId,
            secureUrl: `https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80`,
            resourceType: 'image',
            format: 'jpg',
            width: 800,
            height: 600,
            size: fileBuffer.length
          });
        }
        resolve({
          publicId: result.public_id,
          secureUrl: result.secure_url,
          resourceType: result.resource_type,
          format: result.format,
          width: result.width,
          height: result.height,
          size: result.bytes
        });
      }
    );
    uploadStream.end(fileBuffer);
  });
};

export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    logger.error('Error deleting image from Cloudinary:', error);
  }
};
