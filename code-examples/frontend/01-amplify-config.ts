// Amplify Configuration
// File: src/config.ts or similar

import { Amplify } from "aws-amplify";
import config from "../config.json";

// Configure Amplify with Cognito User Pool
Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: config.amplify.userPoolId,
      userPoolClientId: config.amplify.userPoolClientId,
      // Add identityPoolId for Identity Pool support
      identityPoolId: config.amplify.identityPoolId
    }
  }
});

export default Amplify;

