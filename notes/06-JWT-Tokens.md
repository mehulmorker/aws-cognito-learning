# 06. Understanding JWT Tokens

## What are JWT Tokens?

**JWT (JSON Web Token)** is a standard way to securely transmit information between parties as a JSON object.

**Purpose**: Securing APIs over the Internet

## Token Structure

JWT tokens consist of **three parts** separated by dots:

```
header.payload.signature
```

### 1. Header

Contains:
- Token type (JWT)
- Signing algorithm (e.g., RS256)

**Example**:
```json
{
  "alg": "RS256",
  "kid": "xxxxx",
  "typ": "JWT"
}
```

### 2. Payload

Contains:
- **Claims**: Information about the user and token
- User identity
- Groups/permissions
- Token metadata (expiration, issued at, etc.)

**Example**:
```json
{
  "sub": "user-uuid",
  "email": "user@example.com",
  "cognito:groups": ["Admins"],
  "cognito:username": "username",
  "token_use": "id",
  "auth_time": 1234567890,
  "exp": 1234571490,
  "iat": 1234567890
}
```

### 3. Signature

- Cryptographic signature
- Prevents token tampering
- Validates token authenticity

**How it works**:
- Created using header + payload + secret key
- If payload is modified, signature becomes invalid
- Server validates signature to ensure token integrity

## Token Security

### Why Tokens are Secure

1. **Signature Validation**: Any modification invalidates the signature
2. **Expiration**: Tokens have expiration times
3. **Cryptographic**: Uses strong encryption algorithms
4. **Tamper-Proof**: Cannot be edited after creation

### Common Misconception

**Question**: "Can I add 'admin' role to the token payload?"

**Answer**: No! If you modify the payload:
- Signature becomes invalid
- Token will be rejected
- Server validates signature on every request

## Types of Tokens

Cognito provides **three main tokens**:

### 1. ID Token

**Purpose**: Contains user identity information

**Contains**:
- User attributes (email, username, etc.)
- User groups
- User claims

**Use Case**: 
- Identify the user
- Display user information
- Check user groups/permissions

**Example Claims**:
```json
{
  "sub": "user-id",
  "email": "user@example.com",
  "cognito:groups": ["Admins"],
  "cognito:username": "username"
}
```

### 2. Access Token

**Purpose**: Access protected resources

**Contains**:
- Scopes
- Permissions
- Resource access information

**Use Case**:
- Access APIs
- Generate temporary AWS credentials (with Identity Pool)
- Authorize resource access

### 3. Refresh Token

**Purpose**: Obtain new ID and Access tokens

**Characteristics**:
- Long-lived
- Stored securely
- Used to refresh expired tokens

**Use Case**:
- Get new tokens when current ones expire
- Maintain user session

## Decoding JWT Tokens

### Online Tool

Use [JWT.io](https://jwt.io/) to decode tokens:

1. Paste your token
2. View decoded header and payload
3. Verify signature (if you have the public key)

### In Code

```typescript
// Get token as string
const idToken = session.tokens?.idToken?.toString();

// Token is base64url encoded
// Can be decoded to see payload
```

**Note**: You can decode the payload, but cannot modify it without invalidating the signature.

## Token Claims

### Standard Claims

- `sub`: Subject (user ID)
- `exp`: Expiration time
- `iat`: Issued at time
- `auth_time`: Authentication time

### Cognito-Specific Claims

- `cognito:username`: Username
- `cognito:groups`: User groups (array)
- `token_use`: Token type (id/access)
- `aud`: Audience (Client ID)
- `iss`: Issuer (Cognito User Pool)

## Token Lifecycle

```
User Login
    ↓
Cognito Issues Tokens
    ↓
Tokens Stored in Browser
    ↓
Tokens Used for API Calls
    ↓
Tokens Expire
    ↓
Use Refresh Token
    ↓
Get New Tokens
```

## Using Tokens

### In API Requests

```typescript
// Get token
const idToken = session.tokens?.idToken?.toString();

// Use in API request
fetch('https://api.example.com/protected', {
  headers: {
    'Authorization': `Bearer ${idToken}`
  }
});
```

### Token Validation

API Gateway (with Cognito Authorizer):
1. Receives token in Authorization header
2. Validates signature
3. Checks expiration
4. Extracts claims
5. Passes claims to Lambda in event

## Important Points

1. **Never Modify Tokens**: Any modification invalidates them
2. **Expiration**: Tokens expire (typically 1 hour)
3. **Storage**: Store securely (browser storage for web apps)
4. **Transmission**: Always use HTTPS
5. **Validation**: Always validate tokens on server side

## Token Payload Example

```json
{
  "sub": "73944832-1051-7035-a8ae-67d896fe7771",
  "cognito:groups": ["Admins"],
  "iss": "https://cognito-idp.ap-south-1.amazonaws.com/ap-south-1_xxxxx",
  "cognito:username": "username",
  "aud": "client-id",
  "event_id": "e952881a-5247-4c20-b200-3b67ebba5dc5",
  "token_use": "id",
  "auth_time": 1735825751,
  "exp": 1735829351,
  "iat": 1735825751,
  "jti": "480002ff-be72-44fc-b7cc-def97bf5933f"
}
```

## Best Practices

1. **Check Expiration**: Always validate token expiration
2. **Secure Storage**: Use secure storage mechanisms
3. **HTTPS Only**: Always transmit over HTTPS
4. **Token Refresh**: Implement refresh token logic
5. **Error Handling**: Handle expired/invalid tokens gracefully

## Next Steps

Learn how to secure APIs with these tokens in [07-API-Gateway-Securing.md](./07-API-Gateway-Securing.md).

