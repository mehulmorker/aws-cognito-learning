# 04. Managing Users in Cognito

## Overview

This guide covers creating users manually and activating them. In production, users typically sign up through your application, but manual creation is useful for testing.

## Creating a User Manually

### Via AWS Console

1. Navigate to your User Pool
2. Go to **"Users"** tab
3. Click **"Create user"** button

### User Creation Form

**Required Fields**:
- **Username**: Unique identifier
- **Email**: User's email address
- **Password**: Initial password

**Optional**:
- Mark email as verified (for testing)
- Send welcome message (optional)

### User Status After Creation

After creating a user, the status will be:
- **Status**: `FORCE_CHANGE_PASSWORD`
- **Confirmation status**: `Unconfirmed`

**Problem**: You cannot manually confirm the user from the console UI.

## Activating Users

### The Problem

Manually created users are in `FORCE_CHANGE_PASSWORD` status and cannot be used until:
1. User is confirmed
2. Password is set to permanent

### Solution: AWS CLI

Use AWS CLI to set a permanent password and confirm the user.

#### Prerequisites

1. AWS CLI installed
2. AWS credentials configured with admin permissions
3. User Pool ID (from User Pool details)

#### Command

```bash
aws cognito-idp admin-set-user-password \
  --user-pool-id <YOUR_USER_POOL_ID> \
  --username <USERNAME> \
  --password <PASSWORD> \
  --permanent \
  --region <REGION>
```

#### Example

```bash
aws cognito-idp admin-set-user-password \
  --user-pool-id ap-south-1_0Doxtxppt \
  --username morker \
  --password "Test@1234" \
  --permanent \
  --region ap-south-1
```

#### What This Does

1. Sets the password to permanent (not temporary)
2. Confirms the user account
3. User can now log in with these credentials

### Verify User Status

After running the command:

1. Refresh the Users tab in AWS Console
2. Check user status:
   - **Status**: Should be `CONFIRMED`
   - **Confirmation status**: Should be `Confirmed`

## User Management Commands

### List Users

```bash
aws cognito-idp list-users \
  --user-pool-id <USER_POOL_ID> \
  --region <REGION>
```

### Get User Details

```bash
aws cognito-idp admin-get-user \
  --user-pool-id <USER_POOL_ID> \
  --username <USERNAME> \
  --region <REGION>
```

### Delete User

```bash
aws cognito-idp admin-delete-user \
  --user-pool-id <USER_POOL_ID> \
  --username <USERNAME> \
  --region <REGION>
```

### Reset User Password

```bash
aws cognito-idp admin-reset-user-password \
  --user-pool-id <USER_POOL_ID> \
  --username <USERNAME> \
  --region <REGION>
```

## User Sign-Up Flow (Production)

In production, users typically sign up through your application:

### Standard Flow

1. User fills signup form
2. Application calls `signUp()` API
3. Cognito sends confirmation code
4. User enters confirmation code
5. Application calls `confirmSignUp()`
6. User account is confirmed

### Admin-Initiated Flow

1. Admin creates user
2. Cognito sends confirmation link
3. User clicks link
4. Lambda function confirms account

## User Attributes

### Standard Attributes

- `email`
- `phone_number`
- `name`
- `given_name`
- `family_name`
- `preferred_username`

### Custom Attributes

Can be defined in User Pool settings:
- Custom attributes for your application
- Mutable or immutable
- String, number, date, etc.

## User Statuses

### Common Statuses

- **CONFIRMED**: User is confirmed and active
- **FORCE_CHANGE_PASSWORD**: User must change password
- **UNCONFIRMED**: User not yet confirmed
- **ARCHIVED**: User is archived

## Important Points

1. **Manual Creation**: Useful for testing, not for production
2. **Password Policy**: Must meet User Pool password requirements
3. **Email Verification**: Can be bypassed for testing
4. **AWS CLI**: Essential tool for user management
5. **Security**: Never share AWS CLI credentials

## Best Practices

1. **Testing**: Use manual creation for development/testing
2. **Production**: Implement proper signup flow
3. **Password Security**: Enforce strong password policies
4. **User Verification**: Always verify emails in production
5. **User Management**: Use AWS CLI or SDK for bulk operations

## Troubleshooting

### Issue: User can't log in
- **Check**: User status (must be CONFIRMED)
- **Check**: Password is set to permanent
- **Check**: User Pool is active

### Issue: AWS CLI command fails
- **Check**: AWS credentials are configured
- **Check**: User Pool ID is correct
- **Check**: Region matches User Pool region
- **Check**: IAM permissions (need `cognito-idp:AdminSetUserPassword`)

### Issue: User status doesn't change
- **Solution**: Refresh the console page
- **Solution**: Wait a few seconds and check again

## Code Example

Save this command for reference (update with your values):

```bash
# File: activateUser.txt
aws cognito-idp admin-set-user-password \
  --user-pool-id xxxxx \
  --username xxxxx \
  --password "xxxxx" \
  --permanent \
  --region ap-south-1
```

## Next Steps

Now that you have a confirmed user, learn how to authenticate in [05-Amplify-Authentication.md](./05-Amplify-Authentication.md).

