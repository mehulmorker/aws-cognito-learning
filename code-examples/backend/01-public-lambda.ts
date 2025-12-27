// Public Lambda Function
// File: services/PublicLambda.ts
// Handles public endpoints (no authentication required)

import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";

/**
 * Lambda handler for public endpoints
 * @param event - API Gateway event
 * @returns API Gateway response
 */
export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  // Public endpoint - no authentication required
  // Can be accessed by anyone
  
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*' // CORS header
    },
    body: JSON.stringify({
      message: 'Hello from lambda!!',
      timestamp: new Date().toISOString(),
      path: event.path
    })
  };
};

