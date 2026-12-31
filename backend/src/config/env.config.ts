import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('5000'),
  MONGO_URI: z.string().default('mongodb://127.0.0.1:27017/pk_pathology_pharmacy'),
  REDIS_URL: z.string().default('redis://127.0.0.1:6379'),

  JWT_ACCESS_SECRET: z.string().default('super_secret_jwt_access_key_pk_pathology_2026_998877'),
  JWT_REFRESH_SECRET: z.string().default('super_secret_jwt_refresh_key_pk_pathology_2026_112233'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('7d'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('15d'),

  COOKIE_DOMAIN: z.string().default('localhost'),
  COOKIE_SECURE: z.string().transform((val) => val === 'true').default('false'),
  CORS_ORIGINS: z.string().default('http://localhost:5173,http://localhost:3000'),

  ADMIN_EMAIL: z.string().email().default('pk95@gmail.com'),
  ADMIN_INITIAL_PASSWORD: z.string().optional(),

  CLOUDINARY_CLOUD_NAME: z.string().default('pk_cloud'),
  CLOUDINARY_API_KEY: z.string().default('123456789012345'),
  CLOUDINARY_API_SECRET: z.string().default('abcdefghijklmnopqrstuvwxyz1'),

  S3_ENDPOINT: z.string().default('https://s3.us-east-1.amazonaws.com'),
  S3_BUCKET: z.string().default('pk-pathology-private-docs'),
  S3_REGION: z.string().default('us-east-1'),
  S3_ACCESS_KEY: z.string().default('AKIAIOSFODNN7EXAMPLE'),
  S3_SECRET_KEY: z.string().default('wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY'),

  SMTP_HOST: z.string().default('smtp.mailtrap.io'),
  SMTP_PORT: z.string().default('2525'),
  SMTP_USER: z.string().default('mock_smtp_user'),
  SMTP_PASSWORD: z.string().default('mock_smtp_password'),

  RAZORPAY_KEY_ID: z.string().default('rzp_test_1234567890'),
  RAZORPAY_KEY_SECRET: z.string().default('razorpay_secret_key_mock'),
  RAZORPAY_WEBHOOK_SECRET: z.string().default('whsec_razorpay_mock_123'),

  SENTRY_DSN: z.string().optional()
});

export const env = envSchema.parse(process.env);
