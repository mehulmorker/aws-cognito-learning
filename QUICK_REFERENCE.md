# Quick Reference Guide

## AWS CLI Commands

### User Management

```bash
# Set user password (activate user)
aws cognito-idp admin-set-user-password \
  --user-pool-id <POOL_ID> \
  --username <USERNAME> \
  --password <PASSWORD> \
  --permanent \
  --region <REGION>

# Add user to group
aws cognito-idp admin-add-user-to-group \
  --user-pool-id <POOL_ID> \
  --username <USERNAME> \
  --group-name Admins \
  --region <REGION>

# List users
aws cognito-idp list-users \
  --user-pool-id <POOL_ID> \
  --region <REGION>

# Get user details
aws cognito-idp admin-get-user \
  --user-pool-id <POOL_ID> \
  --username <USERNAME> \
  --region <REGION>
```

## NPM Commands

### Frontend Project

```bash
# Install dependencies
npm install

# Install Amplify
npm install aws-amplify @aws-amplify/auth

# Install Identity Pool packages
npm install @aws-sdk/client-cognito-identity @aws-sdk/credential-providers

# Install S3 client
npm install @aws-sdk/client-s3

# Run dev server
npm run dev
```

### CDK Project

```bash
# Install dependencies
npm install

# Install esbuild (required for TypeScript Lambda)
npm install --save-dev esbuild

# Build
npm run build

# Synthesize
cdk synth

# Deploy
cdk deploy

# Destroy
cdk destroy
```

## Configuration Files

### config.json (Frontend)

```json
{
  "credentials": {
    "username": "your-username",
    "password": "your-password"
  },
  "amplify": {
    "userPoolId": "ap-south-1_xxxxxxxxx",
    "userPoolClientId": "xxxxxxxxxxxxxxxxxx",
    "identityPoolId": "ap-south-1:xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
  },
  "aws": {
    "region": "ap-south-1"
  }
}
```

## Code Snippets

### Amplify Configuration

```typescript
import { Amplify } from "aws-amplify";
import config from "../config.json";

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: config.amplify.userPoolId,
      userPoolClientId: config.amplify.userPoolClientId,
      identityPoolId: config.amplify.identityPoolId
    }
  }
});
```

### Login

```typescript
import { signIn, fetchAuthSession } from "@aws-amplify/auth";

const result = await signIn({
  username: "username",
  password: "password"
});

const session = await fetchAuthSession();
const idToken = session.tokens?.idToken?.toString();
```

### Generate Temporary Credentials

```typescript
import { CognitoIdentityClient } from '@aws-sdk/client-cognito-identity';
import { fromCognitoIdentityPool } from "@aws-sdk/credential-providers";

const cognitoIdentityPool = `cognito-idp.${region}.amazonaws.com/${userPoolId}`;
const cognitoIdentity = new CognitoIdentityClient({
  credentials: fromCognitoIdentityPool({
    identityPoolId: identityPoolId,
    clientConfig: { region: region },
    logins: {
      [cognitoIdentityPool]: idToken
    }
  })
});
const credentials = await cognitoIdentity.config.credentials();
```

### S3 Access

```typescript
import { ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";

const client = new S3Client({
  credentials: credentials,
  region: region
});

const result = await client.send(new ListObjectsV2Command({
  Bucket: bucketName
}));
```

### Check Admin Group (Lambda)

```typescript
function isAdmin(event: APIGatewayProxyEvent) {
  const groups = event.requestContext.authorizer?.claims['cognito:groups'];
  if (groups) {
    return (groups as string).includes('Admins');
  }
  return false;
}
```

## S3 CORS Configuration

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

## Key Concepts

### User Pool vs Identity Pool

| Feature | User Pool | Identity Pool |
|---------|-----------|---------------|
| Purpose | Authentication | Authorization |
| Provides | JWT Tokens | AWS Credentials |
| Question | "Who are you?" | "What can you access?" |

### Token Types

- **ID Token**: User identity, groups, attributes
- **Access Token**: Resource access permissions
- **Refresh Token**: Get new tokens

### JWT Structure

```
header.payload.signature
```

## Common Issues & Solutions

### Issue: User can't log in
- Check user status is CONFIRMED
- Verify password is set to permanent
- Check User Pool is active

### Issue: 401 Unauthorized
- Check token is not expired
- Verify token format: `Bearer <token>`
- Ensure API is redeployed

### Issue: CORS Error
- Configure CORS on S3 bucket
- Check allowed origins
- Verify allowed methods

### Issue: Access Denied
- Check IAM role permissions
- Verify resource ARNs
- Check bucket policy

## Important Notes

- **Region**: Always specify region explicitly
- **CORS**: Required for browser access to S3
- **Token Expiration**: Tokens expire (~1 hour)
- **Group Names**: Case-sensitive
- **Lambda Proxy**: Required for accessing event context

