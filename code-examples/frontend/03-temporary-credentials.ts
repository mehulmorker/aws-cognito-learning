// Temporary Credentials Generation
// File: src/TempCreds.ts

import { Amplify } from "aws-amplify";
import config from '../config.json';
import { signIn, fetchAuthSession } from '@aws-amplify/auth';
import { CognitoIdentityClient } from '@aws-sdk/client-cognito-identity';
import { fromCognitoIdentityPool } from "@aws-sdk/credential-providers";

// Configure Amplify
Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: config.amplify.userPoolId,
      userPoolClientId: config.amplify.userPoolClientId,
      identityPoolId: config.amplify.identityPoolId  // Required for Identity Pool
    }
  }
});

/**
 * Login function
 */
async function logIn(userName: string, password: string) {
  const signInResult = await signIn({
    username: userName,
    password: password
  });
  return signInResult;
}

/**
 * Generate temporary credentials for authenticated user
 * @param idToken - ID token from Cognito User Pool
 * @returns Temporary AWS credentials
 */
async function generateTemporaryCredentials(idToken: string) {
  // Compose Cognito Identity Provider string
  const cognitoIdentityPool = `cognito-idp.${config.aws.region}.amazonaws.com/${config.amplify.userPoolId}`;
  
  // Create Cognito Identity Client
  const cognitoIdentity = new CognitoIdentityClient({
    credentials: fromCognitoIdentityPool({
      identityPoolId: config.amplify.identityPoolId,
      clientConfig: { region: config.aws.region },
      logins: {
        [cognitoIdentityPool]: idToken
      }
    })
  });
  
  // Get credentials
  const credentials = await cognitoIdentity.config.credentials();
  return credentials;
}

/**
 * Generate temporary credentials for guest (unauthenticated) user
 * @returns Temporary AWS credentials for guest
 */
async function generateTemporaryGuestCredentials() {
  const cognitoIdentity = new CognitoIdentityClient({
    credentials: fromCognitoIdentityPool({
      identityPoolId: config.amplify.identityPoolId,
      clientConfig: { region: config.aws.region },
      logins: {}  // Empty - no token needed for guest
    })
  });
  
  const credentials = await cognitoIdentity.config.credentials();
  return credentials;
}

/**
 * Main function demonstrating credential generation
 */
async function main() {
  try {
    // 1. Login to get ID token
    const result = await logIn(
      config.credentials.username,
      config.credentials.password
    );
    console.log('login result:', result);
    
    // 2. Get session and ID token
    const session = await fetchAuthSession();
    console.log('login session:', session);
    const idToken = session.tokens?.idToken?.toString();
    console.log('id token:', idToken);
    
    // 3. Generate authenticated credentials (if logged in)
    if (idToken) {
      console.log('Getting temporary credentials for authenticated user:');
      const authCredentials = await generateTemporaryCredentials(idToken);
      console.log('Authenticated credentials:', authCredentials);
    }
    
    // 4. Generate guest credentials
    console.log('Getting temporary credentials for guest user:');
    const guestCredentials = await generateTemporaryGuestCredentials();
    console.log('Guest credentials:', guestCredentials);
    
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
}

/**
 * Export for button click handler
 */
export async function test(element: HTMLButtonElement) {
  element.addEventListener('click', () => main());
}

// Export functions for use in other modules
export { generateTemporaryCredentials, generateTemporaryGuestCredentials };

