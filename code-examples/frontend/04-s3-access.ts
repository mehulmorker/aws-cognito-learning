// S3 Access with Temporary Credentials
// File: src/s3Access.ts

import { ListObjectsV2Command, S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import config from '../config.json';

/**
 * List contents of an S3 bucket
 * @param credentials - Temporary AWS credentials
 * @param bucketName - Name of the S3 bucket
 * @returns List of objects in the bucket
 */
async function listBucketContents(credentials: any, bucketName: string = 'cool-photos13675') {
  const client = new S3Client({
    credentials: credentials,
    region: config.aws.region  // Always specify region explicitly!
  });
  
  const result = await client.send(new ListObjectsV2Command({
    Bucket: bucketName
  }));
  
  return result;
}

/**
 * Upload a file to S3
 * @param credentials - Temporary AWS credentials
 * @param bucketName - Name of the S3 bucket
 * @param key - Object key (file path)
 * @param body - File content (Buffer, Blob, or string)
 * @returns Upload result
 */
async function uploadFile(
  credentials: any,
  bucketName: string,
  key: string,
  body: Buffer | Blob | string
) {
  const client = new S3Client({
    credentials: credentials,
    region: config.aws.region
  });
  
  const result = await client.send(new PutObjectCommand({
    Bucket: bucketName,
    Key: key,
    Body: body
  }));
  
  return result;
}

/**
 * Download a file from S3
 * @param credentials - Temporary AWS credentials
 * @param bucketName - Name of the S3 bucket
 * @param key - Object key (file path)
 * @returns File content
 */
async function downloadFile(
  credentials: any,
  bucketName: string,
  key: string
) {
  const client = new S3Client({
    credentials: credentials,
    region: config.aws.region
  });
  
  const result = await client.send(new GetObjectCommand({
    Bucket: bucketName,
    Key: key
  }));
  
  return result;
}

/**
 * Example: Using credentials to access S3
 */
async function exampleUsage(credentials: any) {
  try {
    // List bucket contents
    const files = await listBucketContents(credentials);
    console.log('Bucket contents:', files.Contents);
    
    // Upload a file (if permissions allow)
    // await uploadFile(credentials, 'bucket-name', 'path/to/file.txt', 'file content');
    
    // Download a file (if permissions allow)
    // const file = await downloadFile(credentials, 'bucket-name', 'path/to/file.txt');
    
  } catch (error: any) {
    console.error('S3 access error:', error.message);
    throw error;
  }
}

export { listBucketContents, uploadFile, downloadFile, exampleUsage };

