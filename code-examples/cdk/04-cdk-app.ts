// CDK App Entry Point
// File: bin/cool_api.ts

#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { CoolApiStack } from '../lib/cool_api-stack';
import { IdentityStack } from '../lib/IdentityStack';

const app = new cdk.App();

// User Pool Stack
new CoolApiStack(app, 'CoolApiStack', {
  /* If you don't specify 'env', this stack will be environment-agnostic.
   * Account/Region-dependent features and context lookups will not work,
   * but a single synthesized template can be deployed anywhere. */

  /* Uncomment the next line to specialize this stack for the AWS Account
   * and Region that are implied by the current CLI configuration. */
  // env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: process.env.CDK_DEFAULT_REGION },

  /* Uncomment the next line if you know exactly what Account and Region you
   * want to deploy the stack to. */
  // env: { account: '123456789012', region: 'us-east-1' },

  /* For more information, see https://docs.aws.amazon.com/cdk/latest/guide/environments.html */
});

// Identity Pool Stack (optional - deploy separately)
// new IdentityStack(app, 'IdentityStack', {
//   // env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: process.env.CDK_DEFAULT_REGION },
// });

