// Basic Login Implementation
// File: src/login.ts

import { Amplify } from "aws-amplify";
import config from "../config.json";
import { signIn, fetchAuthSession } from "@aws-amplify/auth";

// Configure Amplify (should be done once at app startup)
Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: config.amplify.userPoolId,
      userPoolClientId: config.amplify.userPoolClientId,
    },
  },
});

/**
 * Login function
 * @param userName - Username or email
 * @param password - User password
 * @returns Sign-in result
 */
async function logIn(userName: string, password: string) {
  const signInResult = await signIn({
    username: userName,  // Note: lowercase 'username'
    password: password
  });
  return signInResult;
}

/**
 * Main function to demonstrate login flow
 */
async function main() {
  try {
    // Login with credentials from config
    const result = await logIn(
      config.credentials.username,
      config.credentials.password
    );
    console.log("login result:", result);
    
    // Fetch session to get tokens
    const session = await fetchAuthSession();
    console.log("login session:", session);
    
    // Extract ID token
    const idToken = session.tokens?.idToken?.toString();
    console.log("id token:", idToken);
    
    return { result, session, idToken };
  } catch (error) {
    console.error("Login error:", error);
    throw error;
  }
}

/**
 * Export function for button click handler
 * @param element - HTML button element
 */
export async function test(element: HTMLButtonElement) {
  element.addEventListener("click", () => main());
}

// Export login function for use in other modules
export { logIn, main };

