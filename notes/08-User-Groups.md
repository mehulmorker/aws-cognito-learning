# 08. Fine-Grained Authorization with User Groups

## Overview

User Groups allow you to implement **role-based access control (RBAC)** in your application. This enables different permission levels beyond just "authenticated" vs "unauthenticated".

## Problem Statement

Sometimes you need more than two access levels:
- ❌ Public (no auth)
- ❌ Private (authenticated)
- ✅ **Admin** (authenticated + special permissions)

## Solution: Cognito User Groups

User Groups allow you to:
- Organize users into groups
- Assign permissions based on group membership
- Check group membership in application logic

## Creating a User Group

### Via AWS Console

1. Go to your User Pool
2. Navigate to **"Groups"** tab
3. Click **"Create group"**
4. Group name: `Admins` (or any name)
5. Click **"Create group"**

### Group Names

- Case-sensitive
- Use descriptive names
- Common examples: `Admins`, `Managers`, `Users`, `Moderators`

## Adding Users to Groups

### Via AWS Console

1. Go to **"Users"** tab
2. Select a user
3. Go to **"Groups"** section
4. Click **"Add user to group"**
5. Select group: `Admins`
6. Click **"Add"**

### Via AWS CLI

```bash
aws cognito-idp admin-add-user-to-group \
  --user-pool-id <USER_POOL_ID> \
  --username <USERNAME> \
  --group-name Admins \
  --region <REGION>
```

## Groups in JWT Tokens

When a user belongs to groups, the **ID token** includes a `cognito:groups` claim:

```json
{
  "sub": "user-id",
  "cognito:groups": ["Admins"],
  "email": "user@example.com",
  // ... other claims
}
```

**Important**:
- Groups are in the **ID token**, not access token
- Groups are an **array** (user can belong to multiple groups)
- Group names are **case-sensitive**

## Implementing Admin Endpoint

### Step 1: Create Admin Lambda

Create a new Lambda function: `admin-resource`

**Important**: Enable **Lambda Proxy Integration** in API Gateway

### Step 2: Lambda Code

```typescript
import { APIGatewayProxyEvent } from 'aws-lambda'

export const handler = async (event: APIGatewayProxyEvent) => {
    if (isAdmin(event)){
        return {
            statusCode: 200,
            body: JSON.stringify('Oh Admin my admin!'),
        };
    }
    return {
        statusCode: 403,
        body: JSON.stringify('Forbidden, you are not an Admin!!!'),
    };
};

function isAdmin(event: APIGatewayProxyEvent){
    const groups = event.requestContext.authorizer?.claims['cognito:groups'];
    if (groups) {
        return (groups as string).includes('Admins');
    }
    return false;
}
```

### Step 3: Understanding the Code

#### Accessing Groups

```typescript
const groups = event.requestContext.authorizer?.claims['cognito:groups'];
```

**Path to groups**:
- `event` → `requestContext` → `authorizer` → `claims` → `cognito:groups`

**Important**: 
- Use optional chaining (`?.`) to avoid errors
- Groups may not exist if authorizer not configured

#### Checking Group Membership

```typescript
(groups as string).includes('Admins')
```

**Note**: 
- Groups can be string or array
- Use type assertion if needed
- Case-sensitive comparison

### Step 4: Create Admin Resource in API Gateway

1. Create resource: `/admin`
2. Create method: **GET**
3. **Enable Lambda Proxy Integration** (important!)
4. Select Lambda: `admin-resource`
5. Add Cognito Authorizer
6. Deploy API

## Lambda Proxy Integration

### Why It's Needed

**Without Lambda Proxy Integration**:
- Event object is empty
- No access to request context
- Cannot check groups

**With Lambda Proxy Integration**:
- Full event object
- Access to `requestContext.authorizer.claims`
- Can check groups

### How to Enable

When creating method in API Gateway:
- Check **"Use Lambda Proxy integration"** checkbox
- This passes full event to Lambda

## Testing Admin Endpoint

### With Admin User

1. User belongs to `Admins` group
2. Login and get ID token
3. Send request to `/admin` with token
4. **Response**: `200 OK` - "Oh Admin my admin!"

### Without Admin User

1. User does NOT belong to `Admins` group
2. Login and get ID token
3. Send request to `/admin` with token
4. **Response**: `403 Forbidden` - "Forbidden, you are not an Admin!!!"

## Event Structure

With Lambda Proxy Integration, event contains:

```typescript
{
  requestContext: {
    authorizer: {
      claims: {
        sub: "user-id",
        "cognito:groups": "Admins",  // or ["Admins"]
        email: "user@example.com",
        // ... other claims
      }
    },
    // ... other context
  },
  // ... other event properties
}
```

## Common Issues

### Issue: Groups not in token

**Check**:
- User is added to group
- New token generated (old tokens don't have groups)
- User logged out and logged back in

### Issue: Group check fails (case sensitivity)

**Problem**: Group name case mismatch

**Solution**: 
- Ensure exact case match
- `Admins` ≠ `admins` ≠ `ADMINS`

### Issue: Cannot access groups in Lambda

**Check**:
- Lambda Proxy Integration is enabled
- Cognito Authorizer is configured
- API is redeployed

### Issue: Groups is string, not array

**Solution**: Handle both cases

```typescript
const groups = event.requestContext.authorizer?.claims['cognito:groups'];
const groupsArray = Array.isArray(groups) ? groups : [groups];
return groupsArray.includes('Admins');
```

## Best Practices

1. **Group Naming**: Use consistent naming convention
2. **Case Sensitivity**: Always match exact case
3. **Multiple Groups**: Handle users in multiple groups
4. **Error Handling**: Check if groups exist before accessing
5. **Token Refresh**: Users need new tokens after group changes

## Advanced: Multiple Groups

Users can belong to multiple groups:

```json
{
  "cognito:groups": ["Admins", "Moderators", "Users"]
}
```

**Check multiple groups**:

```typescript
function hasAnyGroup(event: APIGatewayProxyEvent, requiredGroups: string[]) {
    const groups = event.requestContext.authorizer?.claims['cognito:groups'];
    if (!groups) return false;
    
    const groupsArray = Array.isArray(groups) ? groups : [groups];
    return requiredGroups.some(group => groupsArray.includes(group));
}
```

## Use Cases

1. **Admin Panel**: Only admins can access
2. **Premium Features**: Different groups for different tiers
3. **Department Access**: Groups per department
4. **Role-Based Permissions**: Different roles have different access

## Next Steps

Learn how to deploy this infrastructure with CDK in [09-CDK-Infrastructure.md](./09-CDK-Infrastructure.md).

