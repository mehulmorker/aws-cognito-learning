# 02. Cognito User Pools - Basics

## What are Cognito User Pools?

**Cognito User Pools** are a **user directory service** that provides:
- User registration and authentication
- User profile management
- Password management
- Multi-factor authentication (MFA)
- Social identity provider integration
- And many more features

## Key Characteristics

### 1. OpenID Connect Identity Provider
- Cognito is an **OpenID Connect (OIDC) compliant** identity provider
- Can integrate with other identity providers:
  - Google
  - Facebook
  - GitHub
  - Amazon
  - Any OIDC-compliant provider

### 2. User Directory
- Stores user information (username, email, attributes)
- Manages user lifecycle (signup, confirmation, password reset)
- Provides user management APIs

## How User Pools Work

### Basic Flow

```
┌─────────────┐
│   User      │
│ (username,  │
│  password)  │
└──────┬──────┘
       │
       │ Login Request
       │
┌──────▼─────────────────┐
│  Cognito User Pool     │
│                        │
│  - Validates Creds     │
│  - Generates JWT       │
└──────┬─────────────────┘
       │
       │ Returns JWT Token
       │
┌──────▼─────────────────┐
│   Application          │
│                        │
│  - Receives Token      │
│  - Uses Token for API  │
└──────┬─────────────────┘
       │
       │ API Request with Token
       │
┌──────▼─────────────────┐
│   API Gateway          │
│   (Protected by        │
│    Cognito)            │
└──────┬─────────────────┘
       │
       │ Validates Token
       │
┌──────▼─────────────────┐
│   Lambda Function      │
│                        │
│  - Processes Request   │
│  - Can access AWS      │
│    Resources           │
└────────────────────────┘
```

## Sign Up Flows

### 1. Two-Step Process (Standard)

```
User → Provides (username, email, password)
     ↓
Cognito → Returns confirmation code
     ↓
User → Sends confirmation code back
     ↓
Cognito → Confirms account
```

**Steps**:
1. User provides signup information
2. Cognito sends confirmation code (email/SMS)
3. User enters confirmation code
4. Account is confirmed and activated

### 2. Admin Sign Up

```
User → Provides (username, email, password)
     ↓
Cognito → Sends confirmation URL to email
     ↓
User → Clicks URL (triggers Lambda)
     ↓
Lambda → Confirms/activates account
```

**Steps**:
1. User provides signup information
2. Cognito sends confirmation URL via email
3. User clicks URL
4. URL triggers Lambda function
5. Lambda confirms/activates account

## JWT Tokens

When a user successfully authenticates, Cognito returns **JSON Web Tokens (JWT)**:

### Token Types

1. **ID Token**
   - Contains user identity information
   - Includes user attributes, groups, etc.
   - Used to identify the user

2. **Access Token**
   - Used to access protected resources
   - Contains scopes and permissions
   - Can be used to generate temporary AWS credentials

3. **Refresh Token**
   - Used to obtain new ID and access tokens
   - Long-lived token
   - Stored securely

### Token Structure

JWT tokens have **three parts**:

```
header.payload.signature
```

1. **Header**: Algorithm and token type
2. **Payload**: User data and claims
3. **Signature**: Cryptographic signature (prevents tampering)

**Security**: Tokens cannot be edited after creation. If payload is modified, signature becomes invalid.

## Key Features

### User Attributes
- Standard attributes: email, phone, name, etc.
- Custom attributes: Any additional user data
- Mutable vs immutable attributes

### Authentication Flows
- **USER_SRP_AUTH**: Secure Remote Password (default)
- **USER_PASSWORD_AUTH**: Direct username/password
- **ADMIN_USER_PASSWORD_AUTH**: Admin-initiated auth

### Security Features
- Password policies
- Account lockout
- Suspicious login detection
- MFA support

## Use Cases

1. **Web Applications**: User login/signup
2. **Mobile Applications**: Authentication for mobile apps
3. **APIs**: Securing API endpoints
4. **Microservices**: Service-to-service authentication

## Important Points

- User Pools are **region-specific**
- Each User Pool is **isolated** from others
- User data is **encrypted at rest**
- Supports **federation** with external identity providers

## Next Steps

Learn how to create a User Pool in [03-Creating-User-Pool.md](./03-Creating-User-Pool.md).

