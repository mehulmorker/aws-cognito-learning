# 09. Infrastructure as Code with CDK

## Overview

This guide covers deploying Cognito User Pool infrastructure using AWS CDK (Cloud Development Kit) instead of manual console configuration.

## Why Infrastructure as Code?

### Benefits

1. **Version Control**: Track infrastructure changes
2. **Reproducibility**: Deploy same infrastructure anywhere
3. **Automation**: Automated deployments
4. **Professional**: Industry standard approach
5. **Less Error-Prone**: Reduces manual configuration errors

## CDK Project Setup

### Initialize CDK Project

```bash
mkdir cool-api
cd cool-api
cdk init app --language typescript
npm install
```

### Install Dependencies

```bash
npm install aws-cdk-lib constructs
npm install --save-dev @types/node typescript ts-node
npm install --save-dev esbuild  # Important for TypeScript Lambda
```

**Important**: `esbuild` is required for TypeScript Lambda functions. Without it, CDK will try to use Docker.

## CDK Stack Structure

### Main Stack File

`lib/cool_api-stack.ts`:

```typescript
import * as cdk from 'aws-cdk-lib';
import { CognitoUserPoolsAuthorizer, LambdaIntegration, RestApi, MethodOptions, AuthorizationType } from 'aws-cdk-lib/aws-apigateway';
import { UserPool, CfnUserPoolGroup } from 'aws-cdk-lib/aws-cognito';
import { Runtime } from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import { Construct } from 'constructs';
import { join } from 'path';

export class CoolApiStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // ... infrastructure code
  }
}
```

## Cognito Components

### 1. User Pool

```typescript
const userPool = new UserPool(this, 'CoolPool', {
  signInAliases: {
    email: true,
    username: true
  },
});
```

### 2. User Pool Client

```typescript
const userPoolClient = userPool.addClient('CoolClient', {
  authFlows: {
    adminUserPassword: true,
    userPassword: true,
    userSrp: true
  }
});
```

### 3. Cognito Authorizer

```typescript
const authorizer = new CognitoUserPoolsAuthorizer(this, 'CoolAuthorizer', {
  cognitoUserPools: [userPool],
  identitySource: 'method.request.header.Authorization'
});
```

### 4. User Group

```typescript
const adminsGroup = new CfnUserPoolGroup(this, 'Admins', {
  userPoolId: userPool.userPoolId,
  groupName: 'Admins',
});
```

## Lambda Functions

### Using NodejsFunction

CDK provides `NodejsFunction` construct for TypeScript/JavaScript:

```typescript
const publicLambda = new NodejsFunction(this, 'PublicLambda', {
  runtime: Runtime.NODEJS_22_X,
  handler: 'handler',
  entry: join(__dirname, '..', 'services', 'PublicLambda.ts'),
  timeout: cdk.Duration.minutes(1)
});
```

**Key Points**:
- `entry`: Path to source file
- Uses `join()` for cross-platform path handling
- Automatically bundles code
- Requires `esbuild` for TypeScript

### Lambda Code Location

```
project/
├── lib/
│   └── cool_api-stack.ts
└── services/
    ├── PublicLambda.ts
    └── AdminLambda.ts
```

### Lambda Integration

```typescript
const publicLambdaIntegration = new LambdaIntegration(publicLambda);
```

## API Gateway

### Create REST API

```typescript
const api = new RestApi(this, 'CoolApi');
```

### Define Authorization Options

```typescript
const optionsWithAuthorizer: MethodOptions = {
  authorizationType: AuthorizationType.COGNITO,
  authorizer: authorizer
};
```

### Add Resources and Methods

```typescript
// Public endpoint (no auth)
api.root.addResource('public').addMethod('GET', publicLambdaIntegration);

// Private endpoint (Cognito auth required)
api.root.addResource('private').addMethod('GET', publicLambdaIntegration, optionsWithAuthorizer);

// Admin endpoint (Cognito auth + group check)
api.root.addResource('admin').addMethod('GET', adminLambdaIntegration, optionsWithAuthorizer);
```

## Outputs

### CloudFormation Outputs

```typescript
new cdk.CfnOutput(this, 'UserPoolId', {
  value: userPool.userPoolId
});

new cdk.CfnOutput(this, 'UserPoolClientId', {
  value: userPoolClient.userPoolClientId
});

new cdk.CfnOutput(this, 'CoolApiUrl', {
  value: api.url
});
```

### Save Outputs to File

In `package.json`:

```json
{
  "scripts": {
    "deploy": "cdk deploy --require-approval never --outputs-file outputs.json"
  }
}
```

## Deployment

### Synthesize Template

```bash
npm run build
cdk synth
```

**What it does**:
- Compiles TypeScript
- Bundles Lambda functions
- Generates CloudFormation template
- Validates infrastructure

### Deploy Stack

```bash
npm run deploy
# or
cdk deploy
```

**What happens**:
1. Bundles Lambda code
2. Uploads assets to S3
3. Creates/updates CloudFormation stack
4. Creates all AWS resources
5. Outputs values to `outputs.json`

## Lambda Function Examples

### Public Lambda

`services/PublicLambda.ts`:

```typescript
import { APIGatewayProxyEvent } from "aws-lambda";

export const handler = async (event: APIGatewayProxyEvent) => {
    return {
        statusCode: 200,
        body: JSON.stringify('Hello from lambda!!'),
    };
};
```

### Admin Lambda

`services/AdminLambda.ts`:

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

## Important Points

### Path Handling

Use `join()` from Node.js for cross-platform compatibility:

```typescript
import { join } from 'path';

entry: join(__dirname, '..', 'services', 'PublicLambda.ts')
```

**Why**: Works on Windows, Linux, and macOS

### esbuild Requirement

**Must install** `esbuild` for TypeScript Lambda:

```bash
npm install --save-dev esbuild
```

**Without esbuild**: CDK tries to use Docker (more complex)

### Group Name Case Sensitivity

**Important**: Group names are case-sensitive

```typescript
// In CDK
groupName: 'Admins'  // Uppercase A

// In Lambda check
(groups as string).includes('Admins')  // Must match exactly
```

## Deployment Workflow

1. **Write Code**: Infrastructure and Lambda code
2. **Build**: `npm run build`
3. **Synthesize**: `cdk synth` (validate)
4. **Deploy**: `cdk deploy` (create resources)
5. **Test**: Use outputs to test API
6. **Update**: Modify code and redeploy

## Common Issues

### Issue: esbuild not found

**Error**: CDK tries to use Docker

**Solution**: 
```bash
npm install --save-dev esbuild
```

### Issue: Group check fails

**Problem**: Case sensitivity mismatch

**Solution**: Ensure group name matches exactly in CDK and Lambda

### Issue: Lambda code not updating

**Solution**: 
- CDK automatically detects changes
- Redeploy: `cdk deploy`
- Lambda code is bundled on each deployment

## Best Practices

1. **Version Control**: Commit CDK code to Git
2. **Environment Variables**: Use CDK context for different environments
3. **Outputs**: Save outputs to file for easy reference
4. **Testing**: Test locally before deploying
5. **Documentation**: Document stack structure

## Next Steps

Proceed to Identity Pools section starting with [10-Identity-Pools-Introduction.md](./10-Identity-Pools-Introduction.md).

