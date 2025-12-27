// Making API Requests with JWT Token
// File: src/apiRequest.ts

import { fetchAuthSession } from '@aws-amplify/auth';

/**
 * Make authenticated API request to protected endpoint
 * @param url - API endpoint URL
 * @param method - HTTP method (GET, POST, etc.)
 * @param body - Request body (optional)
 * @returns API response
 */
async function makeAuthenticatedRequest(
  url: string,
  method: string = 'GET',
  body?: any
) {
  try {
    // Get ID token from session
    const session = await fetchAuthSession();
    const idToken = session.tokens?.idToken?.toString();
    
    if (!idToken) {
      throw new Error('No ID token available. User must be logged in.');
    }
    
    // Prepare request options
    const options: RequestInit = {
      method: method,
      headers: {
        'Authorization': `Bearer ${idToken}`,
        'Content-Type': 'application/json'
      }
    };
    
    // Add body if provided
    if (body) {
      options.body = JSON.stringify(body);
    }
    
    // Make request
    const response = await fetch(url, options);
    
    // Check if request was successful
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized: Token may be expired or invalid');
      }
      if (response.status === 403) {
        throw new Error('Forbidden: User does not have required permissions');
      }
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }
    
    // Parse and return response
    const data = await response.json();
    return data;
    
  } catch (error) {
    console.error('API request error:', error);
    throw error;
  }
}

/**
 * Example: Call public endpoint (no auth required)
 */
async function callPublicEndpoint(apiUrl: string) {
  const response = await fetch(`${apiUrl}/public`);
  const data = await response.json();
  return data;
}

/**
 * Example: Call private endpoint (auth required)
 */
async function callPrivateEndpoint(apiUrl: string) {
  return await makeAuthenticatedRequest(`${apiUrl}/private`);
}

/**
 * Example: Call admin endpoint (auth + group required)
 */
async function callAdminEndpoint(apiUrl: string) {
  return await makeAuthenticatedRequest(`${apiUrl}/admin`);
}

// Export functions
export {
  makeAuthenticatedRequest,
  callPublicEndpoint,
  callPrivateEndpoint,
  callAdminEndpoint
};

