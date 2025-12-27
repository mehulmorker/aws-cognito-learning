# 12. Generating Temporary Credentials

## Overview

This guide covers generating temporary AWS credentials from a Cognito Identity Pool using AWS Amplify and AWS SDK.

## Prerequisites

### Install Required Packages

```bash
npm install @aws-sdk/client-cognito-identity @aws-sdk/credential-providers
```

**Packages**:
- `@aws-sdk/client-cognito-identity`: Cognito Identity client
- `@aws-sdk/credential-providers`: Credential provider utilities

## Configuration

### Update config.json

Add Identity Pool ID to configuration:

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

### Update Amplify Configuration

```typescript
import { Amplify } from "aws-amplify";
import config from "../config.json";

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: config.amplify.userPoolId,
      userPoolClientId: config.amplify.userPoolClientId,
      identityPoolId: config.amplify.identityPoolId  // Add this
    }
  }
});
```

## Generate Credentials for Authenticated User

### Import Required Modules

```typescript
import { CognitoIdentityClient } from '@aws-sdk/client-cognito-identity';
import { fromCognitoIdentityPool } from "@aws-sdk/credential-providers";
```

### Function Implementation

```typescript
async function generateTemporaryCredentials(idToken: string) {
  // Compose Cognito Identity Provider string
  const cognitoIdentityPool = `cognito-idp.${config.aws.region}.amazonaws.com/${config.amplify.userPoolId}`;
  
  // Create Cognito Identity Client
  const cognitoIdentity = new CognitoIdentityClient({
    credentials: fromCognitoIdentityPool({
      identityPoolId: config.amplify.identityPoolId,
      clientConfig: { region: config.aws.region },
      logins: {
        [cognitoIdentityPool]: idToken
      }
    })
  });
  
  // Get credentials
  const credentials = await cognitoIdentity.config.credentials();
  return credentials;
}
```

### Understanding the Code

#### 1. Cognito Identity Provider String

```typescript
const cognitoIdentityPool = `cognito-idp.${region}.amazonaws.com/${userPoolId}`;
```

**Format**: `cognito-idp.<region>.amazonaws.com/<userPoolId>`

**Example**: `cognito-idp.ap-south-1.amazonaws.com/ap-south-1_0Doxtxppt`

#### 2. Cognito Identity Client

```typescript
new CognitoIdentityClient({
  credentials: fromCognitoIdentityPool({...})
});
```

- Creates client for Identity Pool operations
- Uses credential provider to get temporary credentials

#### 3. Logins Object

```typescript
logins: {
  [cognitoIdentityPool]: idToken
}
```

- Maps identity provider to token
- Identity Pool uses this to validate and exchange token

#### 4. Get Credentials

```typescript
const credentials = await cognitoIdentity.config.credentials();
```

- Returns temporary AWS credentials
- Credentials are scoped by IAM role

## Generate Credentials for Guest User

### Function Implementation

```typescript
async function generateTemporaryGuestCredentials() {
  const cognitoIdentity = new CognitoIdentityClient({
    credentials: fromCognitoIdentityPool({
      identityPoolId: config.amplify.identityPoolId,
      clientConfig: { region: config.aws.region },
      logins: {}  // Empty - no token needed
    })
  });
  
  const credentials = await cognitoIdentity.config.credentials();
  return credentials;
}
```

### Key Difference

- **Authenticated**: Provide ID token in `logins` object
- **Guest**: Provide empty `logins` object

## Using the Functions

### Complete Example

```typescript
async function main() {
  // 1. Login to get ID token
  const result = await logIn(
    config.credentials.username,
    config.credentials.password
  );
  
  // 2. Get session and ID token
  const session = await fetchAuthSession();
  const idToken = session.tokens?.idToken?.toString();
  
  // 3. Generate authenticated credentials (if logged in)
  if (idToken) {
    console.log('Getting temporary credentials for authenticated user:');
    const authCredentials = await generateTemporaryCredentials(idToken);
    console.log(authCredentials);
  }
  
  // 4. Generate guest credentials
  console.log('Getting temporary credentials for guest user:');
  const guestCredentials = await generateTemporaryGuestCredentials();
  console.log(guestCredentials);
}
```

## Credentials Structure

### Temporary Credentials Object

```typescript
{
  accessKeyId: "ASIA...",
  secretAccessKey: "xxx...",
  sessionToken: "xxx...",
  expiration: Date,
  identityId: "ap-south-1:xxx-xxx-xxx"
}
```

### Credential Components

1. **accessKeyId**: AWS access key
2. **secretAccessKey**: AWS secret key
3. **sessionToken**: Session token (required for temporary credentials)
4. **expiration**: When credentials expire (typically 1 hour)
5. **identityId**: Unique identity ID from Identity Pool

## Important Points

### 1. Region Specification

**Always specify region explicitly**:

```typescript
clientConfig: { region: config.aws.region }
```

SDK clients sometimes forget the region, causing errors.

### 2. Token Requirement

- **Authenticated**: Must provide valid ID token
- **Guest**: No token needed (empty logins object)

### 3. Credential Expiration

- Credentials expire (typically 1 hour)
- Need to refresh before expiration
- SDK handles refresh automatically in some cases

### 4. Identity ID

- Unique per user/identity
- Persists across credential refreshes
- Can be used to track user identity

## Common Issues

### Issue: "Region is missing"

**Solution**: Always specify region in `clientConfig`

### Issue: "Invalid token"

**Check**:
- Token is not expired
- Token is from correct User Pool
- Identity Pool is configured with correct User Pool

### Issue: "Identity Pool not found"

**Check**:
- Identity Pool ID is correct
- Region matches Identity Pool region

## Best Practices

1. **Error Handling**: Wrap in try-catch blocks
2. **Token Validation**: Check token exists before using
3. **Region**: Always specify region explicitly
4. **Security**: Never log credentials in production
5. **Refresh**: Handle credential expiration

## Next Steps

Learn how to use these credentials to access AWS resources (S3) in [13-S3-Access.md](./13-S3-Access.md).

