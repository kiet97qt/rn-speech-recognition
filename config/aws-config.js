import { AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_SESSION_TOKEN, AWS_REGION } from '@env';

export const AWS_CONFIG = {
  region: AWS_REGION || 'us-east-1',
  accessKeyId: AWS_ACCESS_KEY_ID || '',
  secretAccessKey: AWS_SECRET_ACCESS_KEY || '',
  sessionToken: AWS_SESSION_TOKEN || '', // Optional
};
