# 11. Creating a Cognito Identity Pool

## Overview

This guide covers creating a Cognito Identity Pool through the AWS Console.

## Step-by-Step Guide

### Step 1: Navigate to Identity Pools

1. Go to **Amazon Cognito** service
2. Click **"Identity pools"** (left sidebar)
3. Click **"Create identity pool"**

### Step 2: Configure Access

**Two Access Types**:

1. **Authenticated access** ☑
   - Users with valid tokens
   - More permissions typically

2. **Guest access** ☑
   - Users without authentication
   - Limited permissions typically

**Note**: In older AWS Console versions, "Guest access" was called "Unauthenticated access" - they're the same thing.

### Step 3: Configure Identity Source

**Identity Provider**:
- Select **"Amazon Cognito user pool"**
- Other options: Google, Facebook, Amazon, OpenID Connect, SAML

**If using Cognito User Pool**:
1. Select your User Pool
2. Select your App Client ID
3. Click **"Next"**

### Step 4: Configure IAM Roles

#### Authenticated Role

1. **Option 1**: Create new IAM role
   - Role name: `CoolAuthRole` (or any name)
   - Cognito will generate the role

2. **Option 2**: Use existing IAM role
   - Select from dropdown

**Initial Policy**: Very limited (can only assume the role)

#### Guest Role

1. **Option 1**: Create new IAM role
   - Role name: `CoolGuestRole` (or any name)

2. **Option 2**: Use existing IAM role

**Initial Policy**: Very limited (can only assume the role)

**Important**: You'll add permissions to these roles later.

### Step 5: Review and Create

1. Review configuration
2. Enter Identity pool name: `CoolIdentityPool`
3. Click **"Create"**

### Step 6: Get Identity Pool ID

After creation, you'll see the **Identity Pool ID**:

```
ap-south-1:2346b234-74b2-4374-b06c-21ea49d84880
```

**Important**: Save this ID - you'll need it in your application code.

## Identity Pool Components

### 1. Identity Pool ID

- Unique identifier
- Format: `region:uuid`
- Used in application code

### 2. Authenticated Role

- IAM role for authenticated users
- More permissions typically
- Assumed when user provides valid token

### 3. Guest Role

- IAM role for unauthenticated users
- Limited permissions typically
- Assumed when no token provided

### 4. Identity Provider

- Source of identity (User Pool, Google, etc.)
- Validates tokens/credentials

## IAM Role Configuration

### Trust Relationship

Identity Pool roles have a trust relationship with:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "cognito-identity.amazonaws.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "cognito-identity.amazonaws.com:aud": "identity-pool-id"
        },
        "ForAnyValue:StringLike": {
          "cognito-identity.amazonaws.com:amr": "authenticated"
        }
      }
    }
  ]
}
```

**Key Points**:
- `aud`: Identity Pool ID
- `amr`: "authenticated" or "unauthenticated"

### Initial Permissions

Initially, roles only have permission to assume themselves. You'll add more permissions later.

## Adding Permissions to Roles

### Example: S3 Read Access

1. Go to **IAM** service
2. Find your role (e.g., `CoolAuthRole`)
3. Click **"Add permissions"** → **"Attach policies"**
4. Search for: `AmazonS3ReadOnlyAccess`
5. Attach policy
6. Click **"Add permissions"**

**Result**: Authenticated users can now read from S3 buckets.

## Important Notes

### Region Specificity

- Identity Pools are region-specific
- Must match User Pool region (if using Cognito User Pool)

### Cost

- Identity Pools are **free**
- You pay only for AWS services accessed
- No per-user charges

### Security

- Roles should follow **principle of least privilege**
- Guest role should have minimal permissions
- Authenticated role should have only necessary permissions

## Common Configuration

### Authenticated Role Permissions

Common permissions for authenticated users:
- S3 read/write to specific bucket
- DynamoDB read/write to specific table
- Lambda invoke specific functions

### Guest Role Permissions

Common permissions for guests:
- S3 read from public bucket
- Limited DynamoDB read
- Or no permissions at all

## Troubleshooting

### Issue: Can't find Identity Pool

**Solution**: Check you're in the correct region

### Issue: Role not working

**Check**:
- Trust relationship is correct
- Identity Pool ID matches
- AMR condition matches ("authenticated" or "unauthenticated")

### Issue: Permissions not applying

**Solution**: 
- Verify policy is attached to role
- Check policy allows the action
- Ensure resource ARN is correct

## Next Steps

Learn how to generate temporary credentials in your application in [12-Temporary-Credentials.md](./12-Temporary-Credentials.md).

