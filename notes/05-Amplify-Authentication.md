# 05. AWS Amplify Authentication

## Overview

This guide covers setting up a frontend application to authenticate users with Cognito using AWS Amplify libraries.

## Project Setup

### 1. Create Vite + TypeScript Project

```bash
npm create vite@latest first
# Select: Vanilla TypeScript
cd first
npm install
npm run dev
```

### 2. Install AWS Amplify Packages

```bash
npm install aws-amplify @aws-amplify/auth
```

**Packages**:
- `aws-amplify`: Core Amplify library
- `@aws-amplify/auth`: Authentication module

## Configuration File

Create `config.json` (add to `.gitignore`):

```json
{
  "credentials": {
    "username": "your-username",
    "password": "your-password"
  },
  "amplify": {
    "userPoolId": "ap-south-1_xxxxxxxxx",
    "userPoolClientId": "xxxxxxxxxxxxxxxxxx"
  },
  "aws": {
    "region": "ap-south-1"
  }
}
```

**Important**: 
- Never commit `config.json` to version control
- Contains sensitive credentials
- Add to `.gitignore`

## Amplify Configuration

### Basic Setup

```typescript
import { Amplify } from "aws-amplify";
import config from "../config.json";

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: config.amplify.userPoolId,
      userPoolClientId: config.amplify.userPoolClientId,
    },
  },
});
```

**Key Points**:
- Must configure before using authentication
- Strong TypeScript types (helps catch errors)
- Requires both User Pool ID and Client ID

## Login Function

### Import Required Functions

```typescript
import { signIn, fetchAuthSession } from "@aws-amplify/auth";
```

### Login Implementation

```typescript
async function logIn(userName: string, password: string) {
  const signInResult = await signIn({
    username: userName,
    password: password,
  });
  return signInResult;
}
```

**Important**: 
- Parameter is `username` (lowercase), not `userName`
- Returns a boolean-like result (`isSignedIn: true`)

### Main Function

```typescript
async function main() {
  const result = await logIn(
    config.credentials.username,
    config.credentials.password
  );
  console.log("login result:", result);
  
  const session = await fetchAuthSession();
  console.log("login session:", session);
  
  const idToken = session.tokens?.idToken?.toString();
  console.log("id token:", idToken);
}
```

## Understanding the Login Result

### Sign-In Result

```typescript
{
  isSignedIn: true,
  nextStep: {
    signInStep: 'DONE'
  }
}
```

**Note**: The result is simple - just indicates success.

### Session Object

The `fetchAuthSession()` returns a rich session object:

```typescript
{
  tokens: {
    idToken: {
      // JWT token object
      toString: () => string  // Get token as string
    },
    accessToken: {
      // Access token object
    },
    refreshToken: {
      // Refresh token
    }
  },
  credentials: {
    // AWS credentials (if using Identity Pool)
  }
}
```

## Browser Storage

After successful login, Amplify stores tokens in **browser Local Storage**:

**Location**: Browser DevTools → Application → Local Storage

**Stored Data**:
- ID Token
- Access Token
- Refresh Token
- Sign-in details
- Login ID

**Security Note**: Tokens are stored in browser storage. Consider security implications.

## Getting Tokens in Code

### ID Token

```typescript
const session = await fetchAuthSession();
const idToken = session.tokens?.idToken?.toString();
```

### Access Token

```typescript
const accessToken = session.tokens?.accessToken?.toString();
```

### Refresh Token

```typescript
const refreshToken = session.tokens?.refreshToken?.toString();
```

## Complete Example

```typescript
// login.ts
import { Amplify } from "aws-amplify";
import config from "../config.json";
import { signIn, fetchAuthSession } from "@aws-amplify/auth";

// Configure Amplify
Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: config.amplify.userPoolId,
      userPoolClientId: config.amplify.userPoolClientId,
    },
  },
});

// Login function
async function logIn(userName: string, password: string) {
  const signInResult = await signIn({
    username: userName,
    password: password,
  });
  return signInResult;
}

// Main function
async function main() {
  const result = await logIn(
    config.credentials.username,
    config.credentials.password
  );
  console.log("login result:", result);
  
  const session = await fetchAuthSession();
  console.log("login session:", session);
  
  const idToken = session.tokens?.idToken?.toString();
  console.log("id token:", idToken);
}

// Export for button click
export async function test(element: HTMLButtonElement) {
  element.addEventListener("click", () => main());
}
```

## Common Issues

### Issue: "User is already signed in"

**Solution**: Clear browser storage
- Chrome: DevTools → Application → Clear storage
- Or: Delete cookies and site data

### Issue: Configuration error

**Check**:
- User Pool ID is correct
- Client ID is correct
- Region matches User Pool region
- Config file is properly imported

### Issue: TypeScript errors

**Solution**: 
- Ensure `@aws-amplify/auth` is installed
- Check TypeScript version compatibility
- Use latest Amplify version

## Important Points

1. **Configuration First**: Always configure Amplify before using auth
2. **TypeScript Types**: Strong typing helps catch errors early
3. **Session Management**: Use `fetchAuthSession()` to get tokens
4. **Browser Storage**: Tokens stored automatically in Local Storage
5. **Security**: Never commit credentials to version control

## Next Steps

Learn about JWT tokens in detail in [06-JWT-Tokens.md](./06-JWT-Tokens.md).

