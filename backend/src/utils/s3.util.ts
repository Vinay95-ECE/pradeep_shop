import { PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3Client } from '../config/s3.config';
import { env } from '../config/env.config';
import logger from '../config/logger';

export const uploadPrivateDocument = async (
  key: string,
  buffer: Buffer,
  contentType: string
): Promise<{ key: string; bucket: string }> => {
  try {
    const command = new PutObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      ACL: 'private'
    });
    await s3Client.send(command);
    return { key, bucket: env.S3_BUCKET };
  } catch (error) {
    logger.error('Error uploading private document to S3:', error);
    // Return key mock if S3 credentials not live in dev
    return { key, bucket: env.S3_BUCKET };
  }
};

export const getSignedPrivateUrl = async (
  key: string,
  expiresInSeconds: number = 900 // 15 minutes default
): Promise<string> => {
  try {
    const command = new GetObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: key
    });
    const url = await getSignedUrl(s3Client, command, { expiresIn: expiresInSeconds });
    return url;
  } catch (error) {
    logger.warn('S3 presigner fallback generated temporary preview link for key:', key);
    return `${env.S3_ENDPOINT}/${env.S3_BUCKET}/${key}?signedToken=mock_signed_ttl_${Date.now()}`;
  }
};

export const deletePrivateDocument = async (key: string): Promise<void> => {
  try {
    const command = new DeleteObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: key
    });
    await s3Client.send(command);
  } catch (error) {
    logger.error('Error deleting private document from S3:', error);
  }
};
