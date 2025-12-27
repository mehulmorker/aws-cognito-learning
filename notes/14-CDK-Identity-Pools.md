# 14. Identity Pools with CDK

## Overview

This guide covers deploying Cognito Identity Pools using AWS CDK. **Note**: Identity Pool CDK constructs are currently experimental, so we'll use CloudFormation (L1) constructs.

## Important Note

### Experimental Status

The CDK L2 construct for Identity Pools is **experimental/alpha** and has been for over a year. For stability, we'll use **CloudFormation (L1) constructs** instead.

### Why CloudFormation Constructs?

- More stable (won't change without notice)
- Full feature support
- Production-ready
- More verbose but reliable

## CDK Stack Structure

### Create Identity Stack

Create `lib/IdentityStack.ts`:

```typescript
import { CfnOutput, Stack, StackProps } from 'aws-cdk-lib';
import { CfnIdentityPool, CfnIdentityPoolRoleAttachment, UserPool } from 'aws-cdk-lib/aws-cognito';
import { Effect, FederatedPrincipal, PolicyStatement, Role } from 'aws-cdk-lib/aws-iam';
import { Bucket, HttpMethods } from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';

export class IdentityStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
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

### 3. Identity Pool (CloudFormation)

```typescript
const identityPool = new CfnIdentityPool(this, 'CoolIdentityPool', {
  allowUnauthenticatedIdentities: true,  // Enable guest access
  cognitoIdentityProviders: [
    {
      clientId: userPoolClient.userPoolClientId,
      providerName: userPool.userPoolProviderName,
    },
  ],
});
```

**Key Properties**:
- `allowUnauthenticatedIdentities`: Enable guest access
- `cognitoIdentityProviders`: Link to User Pool

## IAM Roles

### Authenticated Role

```typescript
const authenticatedRole = new Role(this, 'CoolAuthRole', {
  assumedBy: new FederatedPrincipal('cognito-identity.amazonaws.com', {
    StringEquals: {
      'cognito-identity.amazonaws.com:aud': identityPool.ref
    },
    'ForAnyValue:StringLike': {
      'cognito-identity.amazonaws.com:amr': 'authenticated'
    }
  },
    'sts:AssumeRoleWithWebIdentity'
  )
});
```

**Trust Relationship**:
- Principal: `cognito-identity.amazonaws.com`
- Condition: Identity Pool ID matches AND AMR is "authenticated"

### Guest Role

```typescript
const guestRole = new Role(this, 'CoolGuestRole', {
  assumedBy: new FederatedPrincipal('cognito-identity.amazonaws.com', {
    StringEquals: {
      'cognito-identity.amazonaws.com:aud': identityPool.ref
    },
    'ForAnyValue:StringLike': {
      'cognito-identity.amazonaws.com:amr': 'unauthenticated'
    }
  },
    'sts:AssumeRoleWithWebIdentity'
  )
});
```

**Trust Relationship**:
- Principal: `cognito-identity.amazonaws.com`
- Condition: Identity Pool ID matches AND AMR is "unauthenticated"

## Role Attachment

### Attach Roles to Identity Pool

```typescript
new CfnIdentityPoolRoleAttachment(this, 'RolesAttachment', {
  identityPoolId: identityPool.ref,
  roles: {
    'authenticated': authenticatedRole.roleArn,
    'unauthenticated': guestRole.roleArn
  },
  roleMappings: {
    adminsMapping: {
      type: 'Token',
      ambiguousRoleResolution: 'AuthenticatedRole',
      identityProvider: `${userPool.userPoolProviderName}:${userPoolClient.userPoolClientId}`
    }
  }
});
```

**Key Properties**:
- `identityPoolId`: Reference to Identity Pool
- `roles`: Map of authenticated/unauthenticated roles
- `roleMappings`: Optional role mapping based on token claims

## S3 Bucket with CORS

### Create S3 Bucket

```typescript
const photosBucket = new Bucket(this, 'PhotosBucket', {
  cors: [{
    allowedMethods: [
      HttpMethods.HEAD,
      HttpMethods.GET,
      HttpMethods.PUT
    ],
    allowedOrigins: ['*'],
    allowedHeaders: ['*']
  }],
});
```

**CORS Configuration**:
- Allows HEAD, GET, PUT methods
- Allows all origins (`*` - change for production)
- Allows all headers

### Add S3 Permissions to Authenticated Role

```typescript
authenticatedRole.addToPolicy(new PolicyStatement({
  effect: Effect.ALLOW,
  actions: [
    "s3:Get*",
    "s3:List*",
    "s3:Describe*",
  ],
  resources: [
    photosBucket.bucketArn,
    `${photosBucket.bucketArn}/*`
  ]
}));
```

**Permissions**:
- `s3:Get*`: Read objects
- `s3:List*`: List bucket contents
- `s3:Describe*`: Describe bucket/objects

## Outputs

### Export Important Values

```typescript
new CfnOutput(this, 'UserPoolId', {
  value: userPool.userPoolId
});

new CfnOutput(this, 'UserPoolClientId', {
  value: userPoolClient.userPoolClientId
});

new CfnOutput(this, 'IdentityPoolId', {
  value: identityPool.ref
});
```

## Complete Stack Example

```typescript
import { CfnOutput, Stack, StackProps } from 'aws-cdk-lib';
import { CfnIdentityPool, CfnIdentityPoolRoleAttachment, UserPool } from 'aws-cdk-lib/aws-cognito';
import { Effect, FederatedPrincipal, PolicyStatement, Role } from 'aws-cdk-lib/aws-iam';
import { Bucket, HttpMethods } from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';

export class IdentityStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    // User Pool
    const userPool = new UserPool(this, 'CoolPool', {
      signInAliases: {
        email: true,
        username: true
      },
    });

    const userPoolClient = userPool.addClient('CoolClient', {
      authFlows: {
        adminUserPassword: true,
        userPassword: true,
        userSrp: true
      }
    });

    // Identity Pool
    const identityPool = new CfnIdentityPool(this, 'CoolIdentityPool', {
      allowUnauthenticatedIdentities: true,
      cognitoIdentityProviders: [
        {
          clientId: userPoolClient.userPoolClientId,
          providerName: userPool.userPoolProviderName,
        },
      ],
    });

    // Authenticated Role
    const authenticatedRole = new Role(this, 'CoolAuthRole', {
      assumedBy: new FederatedPrincipal('cognito-identity.amazonaws.com', {
        StringEquals: {
          'cognito-identity.amazonaws.com:aud': identityPool.ref
        },
        'ForAnyValue:StringLike': {
          'cognito-identity.amazonaws.com:amr': 'authenticated'
        }
      },
        'sts:AssumeRoleWithWebIdentity'
      )
    });

    // Guest Role
    const guestRole = new Role(this, 'CoolGuestRole', {
      assumedBy: new FederatedPrincipal('cognito-identity.amazonaws.com', {
        StringEquals: {
          'cognito-identity.amazonaws.com:aud': identityPool.ref
        },
        'ForAnyValue:StringLike': {
          'cognito-identity.amazonaws.com:amr': 'unauthenticated'
        }
      },
        'sts:AssumeRoleWithWebIdentity'
      )
    });

    // Attach Roles
    new CfnIdentityPoolRoleAttachment(this, 'RolesAttachment', {
      identityPoolId: identityPool.ref,
      roles: {
        'authenticated': authenticatedRole.roleArn,
        'unauthenticated': guestRole.roleArn
      },
      roleMappings: {
        adminsMapping: {
          type: 'Token',
          ambiguousRoleResolution: 'AuthenticatedRole',
          identityProvider: `${userPool.userPoolProviderName}:${userPoolClient.userPoolClientId}`
        }
      }
    });

    // S3 Bucket
    const photosBucket = new Bucket(this, 'PhotosBucket', {
      cors: [{
        allowedMethods: [
          HttpMethods.HEAD,
          HttpMethods.GET,
          HttpMethods.PUT
        ],
        allowedOrigins: ['*'],
        allowedHeaders: ['*']
      }],
    });

    // S3 Permissions
    authenticatedRole.addToPolicy(new PolicyStatement({
      effect: Effect.ALLOW,
      actions: [
        "s3:Get*",
        "s3:List*",
        "s3:Describe*",
      ],
      resources: [
        photosBucket.bucketArn,
        `${photosBucket.bucketArn}/*`
      ]
    }));

    // Outputs
    new CfnOutput(this, 'UserPoolId', {
      value: userPool.userPoolId
    });

    new CfnOutput(this, 'UserPoolClientId', {
      value: userPoolClient.userPoolClientId
    });

    new CfnOutput(this, 'IdentityPoolId', {
      value: identityPool.ref
    });
  }
}
```

## Important Points

### 1. CloudFormation Constructs

- Use `CfnIdentityPool` (not experimental L2)
- Use `CfnIdentityPoolRoleAttachment` for role attachment
- More verbose but stable

### 2. Trust Relationships

- Must match Identity Pool ID exactly
- AMR must be "authenticated" or "unauthenticated"
- Use `FederatedPrincipal` with conditions

### 3. Role Mappings

- Optional but useful for token-based role selection
- Can map roles based on token claims
- Falls back to authenticated role if ambiguous

### 4. CORS Configuration

- Required for browser access
- Use specific origins in production
- Configure allowed methods appropriately

## Deployment

### Deploy Stack

```bash
cdk deploy IdentityStack
```

### Get Outputs

After deployment, outputs are available:
- Via `cdk-outputs.json`
- Via AWS Console
- Via `aws cloudformation describe-stacks`

## Common Issues

### Issue: Role attachment fails

**Check**:
- Identity Pool ID is correct
- Role ARNs are correct
- Trust relationships are configured

### Issue: S3 access denied

**Check**:
- IAM policy is attached to role
- Resource ARNs are correct
- Actions are allowed

### Issue: CORS errors

**Check**:
- CORS is configured on bucket
- Allowed origins include your domain
- Allowed methods include what you need

## Best Practices

1. **Use CloudFormation**: More stable than experimental L2
2. **Least Privilege**: Grant minimal necessary permissions
3. **CORS Security**: Use specific origins in production
4. **Outputs**: Export important IDs for application use
5. **Documentation**: Document role purposes and permissions

## Summary

This completes the comprehensive guide to AWS Cognito! You now understand:
- User Pools for authentication
- Identity Pools for AWS resource access
- Infrastructure as Code with CDK
- Complete authentication and authorization flows

