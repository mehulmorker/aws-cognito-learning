# 01. Introduction to Amazon Cognito

## Overview

This section provides an optional deep dive into **Amazon Cognito**, the service behind AWS Amplify authentication. While Amplify provides a high-level abstraction, understanding Cognito directly gives you more control and flexibility.

## What We'll Build

A small API with **three levels of authentication**:

1. **Public API** - No authentication required
2. **Private API** - Requires authentication token
3. **Admin API** - Requires authentication token + special permissions

## Amazon Cognito Components

Amazon Cognito has **two main components**:

### 1. User Pools
- **Purpose**: Store user data and provide basic authentication
- **Provides**: JWT tokens for authentication
- **Use Case**: "Who are you?" - User identity management

### 2. Identity Pools
- **Purpose**: Provide fine-grained access control to AWS resources
- **Provides**: Temporary AWS credentials
- **Use Case**: "What AWS resources can you access?" - Resource access control

## Course Structure

### Section 1: User Pools
- Understanding User Pools
- Creating User Pools
- User authentication
- JWT tokens
- Securing APIs
- User groups for authorization
- Infrastructure as Code with CDK

### Section 2: Identity Pools
- Understanding Identity Pools
- Creating Identity Pools
- Generating temporary credentials
- Accessing AWS resources (S3 example)
- Infrastructure as Code with CDK

## Key Concepts

### Authentication vs Authorization

- **Authentication**: Verifying who the user is (User Pools)
- **Authorization**: Determining what the user can access (Identity Pools + IAM)

### Why Learn Cognito Directly?

1. **More Control**: Fine-tune authentication flows
2. **Better Understanding**: Know what Amplify does under the hood
3. **Flexibility**: Use Cognito without Amplify if needed
4. **Professional Development**: Many companies use Cognito directly

## Prerequisites

- Basic understanding of AWS services
- Familiarity with JavaScript/TypeScript
- AWS account with appropriate permissions
- AWS CLI configured (for user management)

## Next Steps

Proceed to [02-User-Pools-Basics.md](./02-User-Pools-Basics.md) to learn about User Pools in detail.

