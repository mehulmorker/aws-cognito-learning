# 07. Securing APIs with Cognito

## Overview

This guide covers building a REST API with API Gateway and securing it with Cognito User Pool authentication.

## Architecture

```
Client → API Gateway → Lambda Function → AWS Resources
         (Protected by
          Cognito)
```

## Step 1: Create API Gateway

### Via AWS Console

1. Go to **API Gateway** service
2. Click **"Create API"**
3. Select **"REST API"**
4. Choose **"Build"**
5. Select **"New API"**
6. Enter API name: `CoolApi`
7. Click **"Create API"**

## Step 2: Create Resources

### Public Resource

1. Select root resource (`/`)
2. Click **"Create Resource"**
3. Resource name: `public`
4. Resource path: `/public`
5. Click **"Create Resource"**

### Private Resource

1. Select root resource again
2. Click **"Create Resource"**
3. Resource name: `private`
4. Resource path: `/private`
5. Click **"Create Resource"**

## Step 3: Create Lambda Function

### Create Function

1. Go to **Lambda** service
2. Click **"Create function"**
3. Function name: `cool-function`
4. Runtime: Node.js (latest)
5. Click **"Create function"**

### Lambda Code

```javascript
exports.handler = async (event) => {
    return {
        statusCode: 200,
        body: JSON.stringify('Hello from Lambda!'),
    };
};
```

## Step 4: Create Methods

### Public Method

1. Select `/public` resource
2. Click **"Create Method"**
3. Select **GET**
4. Integration type: **Lambda Function**
5. Select your Lambda function
6. Click **"Save"**

### Private Method

1. Select `/private` resource
2. Click **"Create Method"**
3. Select **GET**
4. Integration type: **Lambda Function**
5. Select your Lambda function
6. Click **"Save"**

## Step 5: Create Cognito Authorizer

### Create Authorizer

1. In API Gateway, go to **"Authorizers"**
2. Click **"Create New Authorizer"**
3. Name: `CoolAuthorizer`
4. Type: **Cognito**
5. Cognito User Pool: Select your User Pool
6. Token Source: `Authorization` (header name)
7. Click **"Create"**

### Important Notes

- **Token Source**: This is the header name where the token will be sent
- **Format**: `Authorization: Bearer <token>`
- Authorizer validates the token before allowing request to Lambda

## Step 6: Protect Private Resource

### Add Authorization

1. Select `/private` resource → **GET** method
2. Click **"Method Request"**
3. Click **"Authorization"** dropdown
4. Select your authorizer: `CoolAuthorizer`
5. Click **"Save"**

### Deploy API

**Important**: After any API Gateway changes, you must **redeploy**:

1. Click **"Actions"** → **"Deploy API"**
2. Deployment stage: `dev` (or create new)
3. Click **"Deploy"**

## Step 7: Test API

### Get API URL

After deployment, you'll get an invocation URL:
```
https://xxxxx.execute-api.region.amazonaws.com/dev
```

### Test Public Endpoint

```bash
# No authentication required
curl https://xxxxx.execute-api.region.amazonaws.com/dev/public
# Response: "Hello from Lambda!"
```

### Test Private Endpoint (Without Token)

```bash
curl https://xxxxx.execute-api.region.amazonaws.com/dev/private
# Response: 401 Unauthorized
```

### Test Private Endpoint (With Token)

```typescript
// Get token from your frontend app
const idToken = session.tokens?.idToken?.toString();

// Use in request
fetch('https://xxxxx.execute-api.region.amazonaws.com/dev/private', {
  headers: {
    'Authorization': `Bearer ${idToken}`
  }
});
```

## Using REST Client (VS Code)

Create `requests.http` file:

```http
### Public endpoint (no auth)
GET https://xxxxx.execute-api.region.amazonaws.com/dev/public

### Private endpoint (with auth)
GET https://xxxxx.execute-api.region.amazonaws.com/dev/private
Authorization: Bearer <your-id-token>
```

## How It Works

### Request Flow

1. **Client** sends request with token in `Authorization` header
2. **API Gateway** receives request
3. **Authorizer** validates token:
   - Checks signature
   - Verifies expiration
   - Extracts claims
4. If valid: Request proceeds to Lambda
5. If invalid: Returns 401 Unauthorized

### Lambda Event Structure

When using Cognito Authorizer, Lambda receives:

```javascript
{
  requestContext: {
    authorizer: {
      claims: {
        sub: "user-id",
        email: "user@example.com",
        "cognito:groups": ["Admins"],
        // ... other claims
      }
    }
  },
  // ... other event properties
}
```

## Important Points

1. **Redeploy**: Always redeploy API after changes
2. **Token Format**: `Authorization: Bearer <token>`
3. **Authorizer**: Must be configured before protecting methods
4. **Lambda Proxy**: Not needed for basic auth (needed for admin check)
5. **Error Handling**: Handle 401 responses in frontend

## Common Issues

### Issue: Still getting 401 after adding token

**Solutions**:
- Check token is not expired
- Verify token format: `Bearer <token>`
- Ensure API is redeployed
- Check authorizer is correctly configured

### Issue: Changes not taking effect

**Solution**: Redeploy the API to the stage

### Issue: Token validation fails

**Check**:
- Token is from correct User Pool
- Token hasn't expired
- User Pool ID matches in authorizer

## Best Practices

1. **HTTPS Only**: Always use HTTPS for API endpoints
2. **Token Expiration**: Handle token expiration gracefully
3. **Error Messages**: Don't expose sensitive info in errors
4. **Rate Limiting**: Consider adding rate limiting
5. **CORS**: Configure CORS if needed for browser requests

## Next Steps

Learn about fine-grained authorization with User Groups in [08-User-Groups.md](./08-User-Groups.md).

