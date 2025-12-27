// Private Lambda Function
// File: services/PrivateLambda.ts
// Handles private endpoints (authentication required, no group check)

import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";

/**
 * Lambda handler for private endpoints
 * Authentication is handled by API Gateway Cognito Authorizer
 * This function only executes if user is authenticated
 * 
 * @param event - API Gateway event
 * @returns API Gateway response
 */
export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  // User is authenticated (API Gateway verified the token)
  // Access user information from event context
  
  const claims = event.requestContext.authorizer?.claims;
  const username = claims?.['cognito:username'];
  const email = claims?.email;
  const userId = claims?.sub;
  
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    },
    body: JSON.stringify({
      message: 'Hello from lambda!!',
      user: {
        username: username,
        email: email,
        userId: userId
      },
      timestamp: new Date().toISOString(),
      path: event.path
    })
  };
};

