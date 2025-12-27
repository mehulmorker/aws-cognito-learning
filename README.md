# AWS Cognito Course Notes

Comprehensive revision notes and code examples from the AWS Cognito course video.

## 📺 Course Video

**Followed Tutorial**: [AWS Cognito Course - YouTube](https://www.youtube.com/watch?v=-l0fKbdE-d4)

This repository contains detailed notes and code examples based on the YouTube tutorial. The course covers:

- Cognito User Pools (authentication)
- Cognito Identity Pools (authorization for AWS resources)
- API Gateway integration
- AWS CDK infrastructure as code
- Frontend authentication with AWS Amplify

**Note**: These notes are created from the course transcript and are intended for revision and reference purposes.

## 📚 Table of Contents

### Section 1: Cognito User Pools

- [01-Introduction.md](./notes/01-Introduction.md) - Overview of Amazon Cognito
- [02-User-Pools-Basics.md](./notes/02-User-Pools-Basics.md) - Understanding User Pools
- [03-Creating-User-Pool.md](./notes/03-Creating-User-Pool.md) - Creating User Pool in AWS Console
- [04-Managing-Users.md](./notes/04-Managing-Users.md) - User Creation and Activation
- [05-Amplify-Authentication.md](./notes/05-Amplify-Authentication.md) - Using AWS Amplify for Login
- [06-JWT-Tokens.md](./notes/06-JWT-Tokens.md) - Understanding JWT Tokens
- [07-API-Gateway-Securing.md](./notes/07-API-Gateway-Securing.md) - Securing APIs with Cognito
- [08-User-Groups.md](./notes/08-User-Groups.md) - Fine-grained Authorization with Groups
- [09-CDK-Infrastructure.md](./notes/09-CDK-Infrastructure.md) - Infrastructure as Code with CDK

### Section 2: Cognito Identity Pools

- [10-Identity-Pools-Introduction.md](./notes/10-Identity-Pools-Introduction.md) - Understanding Identity Pools
- [11-Creating-Identity-Pool.md](./notes/11-Creating-Identity-Pool.md) - Creating Identity Pool in Console
- [12-Temporary-Credentials.md](./notes/12-Temporary-Credentials.md) - Generating Temporary Credentials
- [13-S3-Access.md](./notes/13-S3-Access.md) - Using Credentials to Access S3
- [14-CDK-Identity-Pools.md](./notes/14-CDK-Identity-Pools.md) - Identity Pools with CDK

## 📁 Folder Structure

```
cognito-course-notes/
├── README.md                    # This file
├── notes/                       # Comprehensive notes
│   ├── 01-Introduction.md
│   ├── 02-User-Pools-Basics.md
│   └── ...
└── code-examples/              # Code examples
    ├── frontend/
    ├── backend/
    └── cdk/
```

## 🎯 Learning Objectives

After completing these notes, you should understand:

1. **Cognito User Pools**

   - What they are and their purpose
   - How to create and configure them
   - User authentication flows
   - JWT tokens and their structure
   - Securing APIs with Cognito
   - Role-based access control with groups

2. **Cognito Identity Pools**

   - What they are and their purpose
   - How to create identity pools
   - Generating temporary AWS credentials
   - Using credentials to access AWS resources
   - Authenticated vs unauthenticated access

3. **Infrastructure as Code**
   - Deploying Cognito resources with CDK
   - Best practices for IaC

## 🚀 Quick Start

1. Read the notes in order (01-14)
2. Review code examples in `code-examples/`
3. Practice with the provided projects:
   - `CoolApi/` - CDK project with User Pools
   - `first/` - Frontend authentication demo

## 📝 Notes Format

Each note file includes:

- **Key Concepts**: Main topics covered
- **Detailed Explanations**: In-depth explanations
- **Code Examples**: Relevant code snippets
- **Important Points**: Key takeaways
- **Common Pitfalls**: Things to watch out for
- **Practice Exercises**: Suggested exercises

## 🔗 Related Resources

- [AWS Cognito Documentation](https://docs.aws.amazon.com/cognito/)
- [AWS Amplify Documentation](https://docs.amplify.aws/)
- [JWT.io](https://jwt.io/) - JWT Token Decoder
- [AWS CDK Documentation](https://docs.aws.amazon.com/cdk/)

## 📅 Last Updated

2024 - Based on course transcript
