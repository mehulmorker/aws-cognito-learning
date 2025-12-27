# 13. Accessing S3 with Temporary Credentials

## Overview

This guide covers using temporary AWS credentials to access S3 buckets directly from a browser application.

## Prerequisites

### Install S3 Client

```bash
npm install @aws-sdk/client-s3
```

### Required Permissions

Ensure your IAM role has S3 permissions:

1. Go to **IAM** → **Roles**
2. Select your authenticated role (e.g., `CoolAuthRole`)
3. Add policy: `AmazonS3ReadOnlyAccess` (or custom policy)

## S3 Client Setup

### Import Required Modules

```typescript
import { ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";
```

### Create S3 Client Function

```typescript
async function listBucketContents(credentials: any) {
  const client = new S3Client({
    credentials: credentials,
    region: config.aws.region  // Always specify region!
  });
  
  const bucketName = 'cool-photos13675';  // Your bucket name
  
  const result = await client.send(new ListObjectsV2Command({
    Bucket: bucketName
  }));
  
  return result;
}
```

### Key Points

1. **Credentials**: Pass temporary credentials to S3Client
2. **Region**: Always specify region explicitly
3. **Bucket Name**: Hardcoded for demo (use env variable in production)

## Using Credentials

### Authenticated User

```typescript
async function main() {
  // ... login and get ID token ...
  
  if (idToken) {
    // Get authenticated credentials
    const authCredentials = await generateTemporaryCredentials(idToken);
    
    // List S3 bucket contents
    const bucketFiles = await listBucketContents(authCredentials);
    console.log(bucketFiles);
  }
}
```

### Guest User

```typescript
// Get guest credentials
const guestCredentials = await generateTemporaryGuestCredentials();

try {
  await listBucketContents(guestCredentials);
} catch (error: any) {
  console.log(error.message);  // Will fail if guest role has no permissions
}
```

## CORS Configuration

### The Problem

Browser security (CORS) blocks direct S3 access from web applications.

### The Solution

Configure CORS on your S3 bucket.

### CORS Configuration

Go to S3 bucket → **Permissions** → **Cross-origin resource sharing (CORS)**

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["HEAD", "GET", "PUT"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": [],
    "MaxAgeSeconds": 0
  }
]
```

### CORS Settings Explained

- **AllowedHeaders**: Headers allowed in requests (`*` = all)
- **AllowedMethods**: HTTP methods allowed
- **AllowedOrigins**: Origins allowed (`*` = all, or specify domains)
- **ExposeHeaders**: Headers exposed to client
- **MaxAgeSeconds**: Cache duration for preflight requests

**Note**: For production, replace `*` with specific domains for security.

## Complete Example

### Full Implementation

```typescript
import { Amplify } from "aws-amplify";
import config from '../config.json';
import { signIn, fetchAuthSession } from '@aws-amplify/auth';
import { CognitoIdentityClient } from '@aws-sdk/client-cognito-identity';
import { fromCognitoIdentityPool } from "@aws-sdk/credential-providers";
import { ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";

// Configure Amplify
Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: config.amplify.userPoolId,
      userPoolClientId: config.amplify.userPoolClientId,
      identityPoolId: config.amplify.identityPoolId
    }
  }
});

// Login function
async function logIn(userName: string, password: string) {
  const signInResult = await signIn({
    username: userName,
    password: password
  });
  return signInResult;
}

// Generate authenticated credentials
async function generateTemporaryCredentials(idToken: string) {
  const cognitoIdentityPool = `cognito-idp.${config.aws.region}.amazonaws.com/${config.amplify.userPoolId}`;
  const cognitoIdentity = new CognitoIdentityClient({
    credentials: fromCognitoIdentityPool({
      identityPoolId: config.amplify.identityPoolId,
      clientConfig: { region: config.aws.region },
      logins: {
        [cognitoIdentityPool]: idToken
      }
    })
  });
  const credentials = await cognitoIdentity.config.credentials();
  return credentials;
}

// Generate guest credentials
async function generateTemporaryGuestCredentials() {
  const cognitoIdentity = new CognitoIdentityClient({
    credentials: fromCognitoIdentityPool({
      identityPoolId: config.amplify.identityPoolId,
      clientConfig: { region: config.aws.region },
      logins: {}
    })
  });
  const credentials = await cognitoIdentity.config.credentials();
  return credentials;
}

// List S3 bucket contents
async function listBucketContents(credentials: any) {
  const client = new S3Client({
    credentials: credentials,
    region: config.aws.region
  });
  const bucketName = 'cool-photos13675';
  const result = await client.send(new ListObjectsV2Command({
    Bucket: bucketName
  }));
  return result;
}

// Main function
async function main() {
  // Login
  const result = await logIn(
    config.credentials.username,
    config.credentials.password
  );
  console.log('login result:', result);
  
  // Get session
  const session = await fetchAuthSession();
  const idToken = session.tokens?.idToken?.toString();
  
  // Authenticated user - list bucket
  if (idToken) {
    console.log('Getting temporary credentials for authenticated user:');
    const authCredentials = await generateTemporaryCredentials(idToken);
    const bucketFiles = await listBucketContents(authCredentials);
    console.log(bucketFiles);
  }
  
  // Guest user - try to list bucket (will fail if no permissions)
  console.log('Getting temporary credentials for guest user:');
  const guestCredentials = await generateTemporaryGuestCredentials();
  try {
    await listBucketContents(guestCredentials);
  } catch (error: any) {
    console.log(error.message);  // Expected: Access Denied
  }
}

export async function test(element: HTMLButtonElement) {
  element.addEventListener('click', () => main());
}
```

## Expected Results

### Authenticated User

**Success**: Returns bucket contents

```json
{
  "Contents": [
    {
      "Key": "readme.md",
      "Size": 1234,
      "LastModified": "2024-01-01T00:00:00.000Z"
    },
    {
      "Key": "config.json",
      "Size": 567,
      "LastModified": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### Guest User

**Failure**: Access Denied (if guest role has no S3 permissions)

```
Access Denied
```

## Common Issues

### Issue: CORS Error

**Error**: `CORS policy: No 'Access-Control-Allow-Origin' header`

**Solution**: Configure CORS on S3 bucket

### Issue: Access Denied

**Error**: `Access Denied` or `403 Forbidden`

**Solutions**:
- Check IAM role has S3 permissions
- Verify bucket name is correct
- Check bucket policy allows access

### Issue: Region Mismatch

**Error**: `The bucket you are attempting to access must be addressed using the specified endpoint`

**Solution**: Ensure S3 client region matches bucket region

### Issue: Credentials Expired

**Error**: `The security token included in the request is expired`

**Solution**: Generate new credentials (they expire after ~1 hour)

## Security Best Practices

### 1. CORS Configuration

**Development**: `"AllowedOrigins": ["*"]`
**Production**: `"AllowedOrigins": ["https://yourdomain.com"]`

### 2. IAM Policies

- Use least privilege principle
- Grant only necessary permissions
- Use resource-specific ARNs

### 3. Bucket Policies

- Consider adding bucket policies for additional security
- Use conditions for fine-grained control

### 4. Credential Handling

- Never log credentials
- Handle expiration gracefully
- Refresh credentials before expiration

## Other S3 Operations

### Upload File

```typescript
import { PutObjectCommand } from "@aws-sdk/client-s3";

async function uploadFile(credentials: any, key: string, body: Buffer) {
  const client = new S3Client({
    credentials: credentials,
    region: config.aws.region
  });
  
  await client.send(new PutObjectCommand({
    Bucket: 'cool-photos13675',
    Key: key,
    Body: body
  }));
}
```

### Download File

```typescript
import { GetObjectCommand } from "@aws-sdk/client-s3";

async function downloadFile(credentials: any, key: string) {
  const client = new S3Client({
    credentials: credentials,
    region: config.aws.region
  });
  
  const result = await client.send(new GetObjectCommand({
    Bucket: 'cool-photos13675',
    Key: key
  }));
  
  return result;
}
```

## Next Steps

Learn how to deploy Identity Pools with CDK in [14-CDK-Identity-Pools.md](./14-CDK-Identity-Pools.md).

