# API Gateway Event Structure

## Event Structure with Cognito Authorizer

When using Cognito Authorizer with Lambda Proxy Integration, the event contains:

```typescript
{
  requestContext: {
    authorizer: {
      claims: {
        sub: "user-uuid",
        email: "user@example.com",
        "cognito:username": "username",
        "cognito:groups": "Admins",  // or ["Admins"] if multiple groups
        "token_use": "id",
        "auth_time": 1234567890,
        "exp": 1234571490,
        "iat": 1234567890
      }
    },
    httpMethod: "GET",
    path: "/admin",
    requestId: "request-id",
    // ... other context
  },
  headers: {
    "Authorization": "Bearer <token>",
    // ... other headers
  },
  pathParameters: null,
  queryStringParameters: null,
  body: null,
  // ... other event properties
}
```

## Accessing User Information

```typescript
// User ID
const userId = event.requestContext.authorizer?.claims?.sub;

// Username
const username = event.requestContext.authorizer?.claims?.['cognito:username'];

// Email
const email = event.requestContext.authorizer?.claims?.email;

// Groups (can be string or array)
const groups = event.requestContext.authorizer?.claims?.['cognito:groups'];
const groupsArray = Array.isArray(groups) ? groups : [groups];
```

## Important Notes

1. **Optional Chaining**: Always use `?.` to avoid errors if authorizer is not configured
2. **Groups Format**: Groups can be string or array - handle both cases
3. **Case Sensitivity**: Group names are case-sensitive
4. **Lambda Proxy**: Must enable Lambda Proxy Integration to access event context

