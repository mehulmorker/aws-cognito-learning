// Admin Lambda Function
// File: services/AdminLambda.ts
// Handles admin endpoints (authentication + group membership required)

import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';

/**
 * Check if user is in Admin group
 * @param event - API Gateway event
 * @returns true if user is admin, false otherwise
 */
function isAdmin(event: APIGatewayProxyEvent): boolean {
  // Access groups from event context
  // Path: event.requestContext.authorizer.claims['cognito:groups']
  const groups = event.requestContext.authorizer?.claims['cognito:groups'];
  
  if (!groups) {
    return false;
  }
  
  // Groups can be string or array
  // Handle both cases
  const groupsArray = Array.isArray(groups) ? groups : [groups];
  
  // Check if 'Admins' group is present
  // Note: Group names are case-sensitive!
  return groupsArray.includes('Admins');
}

/**
 * Lambda handler for admin endpoints
 * @param event - API Gateway event
 * @returns API Gateway response
 */
export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  // Check if user is admin
  if (isAdmin(event)) {
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        message: 'Oh Admin my admin!',
        user: event.requestContext.authorizer?.claims['cognito:username'],
        groups: event.requestContext.authorizer?.claims['cognito:groups']
      })
    };
  }
  
  // User is not admin
  return {
    statusCode: 403,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    },
    body: JSON.stringify({
      message: 'Forbidden, you are not an Admin!!!',
      error: 'INSUFFICIENT_PERMISSIONS'
    })
  };
};

