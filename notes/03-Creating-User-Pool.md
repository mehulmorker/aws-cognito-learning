# 03. Creating a Cognito User Pool

## Overview

This guide covers creating a Cognito User Pool through the AWS Console. The process has been simplified in recent AWS Console updates.

## Step-by-Step Guide

### Step 1: Navigate to Cognito Service

1. Go to AWS Console
2. Search for "Cognito" service
3. Select **Amazon Cognito**

### Step 2: Create User Pool

1. Click on **"User pools"** (left sidebar)
2. Click **"Create user pool"** button

### Step 3: Configure Application Type

**Note**: This step is mainly for example code generation. If you already know Cognito, it's not critical.

1. Select application type:
   - **Simple page application (SPA)** - Recommended for web apps
   - Other options available based on your use case

### Step 4: Configure Sign-In Options

**Sign-in identifiers** (what users can use to log in):
- ☑ Email
- ☑ Phone number
- ☑ Username

**Recommended**: Select email and username for flexibility

**Attributes for sign-up** (what information to collect):
- ☑ Email
- ☑ Username
- ☑ Name

### Step 5: Create User Pool

1. Click **"Create"** button
2. Wait for creation to complete
3. User Pool is now ready!

## User Pool Components

After creation, you'll have:

### 1. User Pool ID
- Format: `ap-south-1_xxxxxxxxx`
- Unique identifier for your User Pool
- Used in API calls and configuration

### 2. App Client
- Automatically created by Cognito
- Has a **Client ID**
- Used by applications to interact with User Pool

### 3. Domain
- Optional custom domain
- Used for hosted UI

## Important Configuration Areas

### Users Tab
- View and manage users
- Create users manually
- View user details

### App Integration Tab
- App clients
- Domain configuration
- Identity providers

### Sign-in Experience Tab
- Sign-in options
- Password policies
- MFA settings

### Security Tab
- Password policies
- Account recovery
- Advanced security

## Next Steps

After creating the User Pool:
1. Create a test user (see [04-Managing-Users.md](./04-Managing-Users.md))
2. Configure your application to use the User Pool
3. Test authentication flows

## Important Notes

- **Region**: User Pools are region-specific. Choose your region carefully.
- **App Client**: One is created automatically, but you can create more
- **Cost**: User Pools have a free tier (50,000 MAU)
- **Naming**: Choose descriptive names for production

## Common Settings

### Password Policy
- Minimum length: 8 characters (default)
- Require uppercase, lowercase, numbers, symbols
- Can be customized

### Email Verification
- Enabled by default
- Users receive verification code
- Can be disabled for testing

### MFA
- Optional
- Can be enabled per user or globally
- Supports SMS and TOTP

## Troubleshooting

### Issue: Can't find User Pool
- **Solution**: Check you're in the correct region

### Issue: App Client not visible
- **Solution**: Go to "App integration" tab → "App clients"

### Issue: Domain not available
- **Solution**: Cognito provides a default domain, or configure custom domain

## Next Steps

Learn how to create and manage users in [04-Managing-Users.md](./04-Managing-Users.md).

