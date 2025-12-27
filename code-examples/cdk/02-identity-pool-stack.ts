// CDK Stack: Identity Pool with S3 Access
// File: lib/IdentityStack.ts

import { CfnOutput, Stack, StackProps } from 'aws-cdk-lib';
import { 
  CfnIdentityPool, 
  CfnIdentityPoolRoleAttachment, 
  UserPool 
} from 'aws-cdk-lib/aws-cognito';
import { 
  Effect, 
  FederatedPrincipal, 
  PolicyStatement, 
  Role 
} from 'aws-cdk-lib/aws-iam';
import { Bucket, HttpMethods } from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';

export class IdentityStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    // ============================================
    // Cognito User Pool (required for Identity Pool)
    // ============================================
    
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

    // ============================================
    // Identity Pool
    // ============================================
    
    const identityPool = new CfnIdentityPool(this, 'CoolIdentityPool', {
      allowUnauthenticatedIdentities: true,  // Enable guest access
      cognitoIdentityProviders: [
        {
          clientId: userPoolClient.userPoolClientId,
          providerName: userPool.userPoolProviderName,
        },
      ],
    });

    // ============================================
    // IAM Roles
    // ============================================
    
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

    // ============================================
    // Attach Roles to Identity Pool
    // ============================================
    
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

    // ============================================
    // S3 Bucket with CORS
    // ============================================
    
    const photosBucket = new Bucket(this, 'PhotosBucket', {
      cors: [{
        allowedMethods: [
          HttpMethods.HEAD,
          HttpMethods.GET,
          HttpMethods.PUT
        ],
        allowedOrigins: ['*'],  // Change to specific domains in production
        allowedHeaders: ['*']
      }],
    });

    // ============================================
    // S3 Permissions for Authenticated Role
    // ============================================
    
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

    // ============================================
    // Outputs
    // ============================================
    
    new CfnOutput(this, 'UserPoolId', {
      value: userPool.userPoolId
    });

    new CfnOutput(this, 'UserPoolClientId', {
      value: userPoolClient.userPoolClientId
    });

    new CfnOutput(this, 'IdentityPoolId', {
      value: identityPool.ref
    });

    new CfnOutput(this, 'PhotosBucketName', {
      value: photosBucket.bucketName
    });
  }
}

