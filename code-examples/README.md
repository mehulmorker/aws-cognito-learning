# Code Examples

This folder contains code examples from the course, organized by category.

## Structure

```
code-examples/
├── frontend/          # Frontend authentication examples
│   ├── 01-amplify-config.ts
│   ├── 02-login.ts
│   ├── 03-temporary-credentials.ts
│   ├── 04-s3-access.ts
│   ├── 05-api-request.ts
│   ├── config.example.json
│   └── s3-cors.example.json
├── backend/           # Lambda function examples
│   ├── 01-public-lambda.ts
│   ├── 02-admin-lambda.ts
│   ├── 03-private-lambda.ts
│   └── 04-event-structure.md
└── cdk/               # CDK infrastructure examples
    ├── 01-user-pool-stack.ts
    ├── 02-identity-pool-stack.ts
    ├── 03-package.json.example
    └── 04-cdk-app.ts
```

## Frontend Examples

### 01-amplify-config.ts
Basic Amplify configuration with Cognito User Pool and Identity Pool.

### 02-login.ts
Complete login implementation using AWS Amplify.

### 03-temporary-credentials.ts
Generate temporary AWS credentials for authenticated and guest users.

### 04-s3-access.ts
Access S3 buckets directly from browser using temporary credentials.

### 05-api-request.ts
Make authenticated API requests to protected endpoints.

### config.example.json
Configuration file template (copy to `config.json` and fill in your values).

### s3-cors.example.json
S3 CORS configuration for browser access.

## Backend Examples

### 01-public-lambda.ts
Lambda function for public endpoints (no authentication).

### 02-admin-lambda.ts
Lambda function for admin endpoints with group-based authorization.

### 03-private-lambda.ts
Lambda function for private endpoints (authentication required).

### 04-event-structure.md
Documentation of API Gateway event structure with Cognito authorizer.

## CDK Examples

### 01-user-pool-stack.ts
Complete CDK stack for User Pool, API Gateway, and Lambda functions.

### 02-identity-pool-stack.ts
Complete CDK stack for Identity Pool, IAM roles, and S3 bucket.

### 03-package.json.example
Package.json template for CDK project with required dependencies.

### 04-cdk-app.ts
CDK app entry point showing how to instantiate stacks.

## Usage

### Frontend
1. Copy example files to your frontend project
2. Install required packages: `npm install aws-amplify @aws-amplify/auth @aws-sdk/client-cognito-identity @aws-sdk/credential-providers @aws-sdk/client-s3`
3. Update `config.json` with your Cognito details
4. Import and use the functions

### Backend
1. Copy Lambda functions to your `services/` directory
2. Update CDK stack to reference these files
3. Deploy with `cdk deploy`

### CDK
1. Copy stack files to your `lib/` directory
2. Update `bin/cool_api.ts` to instantiate stacks
3. Install dependencies: `npm install`
4. Deploy: `cdk deploy`

## Important Notes

- **Configuration**: Never commit `config.json` with real credentials
- **CORS**: Configure CORS on S3 buckets for browser access
- **Region**: Always specify region explicitly in SDK clients
- **Lambda Proxy**: Enable Lambda Proxy Integration for accessing event context
- **Group Names**: Case-sensitive - ensure exact match

## Related Projects

See the actual working projects:
- `first/` - Frontend authentication demo
- `CoolApi/` - CDK infrastructure project
