CONFAB System Workflow

1. Introduction

This document explains how the CONFAB backend system works and how its different components interact.

CONFAB allows registered users to create accounts, log in, manage their profiles, communicate directly with other users, interact with an AI assistant powered by the Groq API, and manage blocked users.

The backend is built with Node.js and Express.js, uses PostgreSQL for data storage, Sequelize as its ORM, and JWT for authentication.

2. General System Architecture

The system follows a layered architecture. Each layer has a specific responsibility.

1. Client: Sends HTTP requests to the backend and receives responses.
2. Routes: Define API endpoints and connect requests to the appropriate middleware and controllers.
3. Middleware: Handles authentication, request validation, and error handling.
4. Controllers: Receive validated requests, call services, and return HTTP responses.
5. Services: Contain the main application logic and communicate with the database or external services.
6. Models: Define database tables and their relationships using Sequelize.
7. PostgreSQL: Stores users, conversations, messages, blocks, and sessions.
8. Groq API: Processes messages sent to the AI assistant and returns AI-generated responses.

3. User Registration Workflow

This workflow explains how a new user creates a CONFAB account.

1. The user submits a registration request with a username, email address, and password.
2. The request reaches the registration endpoint.
3. The registration validator checks the submitted information.
4. The validation middleware rejects invalid input.
5. The authentication controller receives the validated request.
6. The authentication service checks whether the username or email already exists.
7. If either is already registered, the service returns an appropriate error.
8. If the details are valid, the password is securely hashed.
9. A new user record is created in PostgreSQL.
10. A user session is created.
11. A JWT is generated for authentication.
12. The backend returns the user's account information and authentication token.

4. User Login Workflow

This workflow explains how an existing user accesses their account.

1. The user submits their email address and password.
2. The login endpoint receives the request.
3. The login validator checks the submitted information.
4. The authentication controller passes the details to the authentication service.
5. The service searches for the account using the email address.
6. The submitted password is compared with the stored password hash.
7. If the credentials are incorrect, an authentication error is returned.
8. If the credentials are correct, a new user session is created.
9. A JWT is generated and returned to the user.
10. The user can now access protected endpoints using the token.

5. Authentication Workflow

CONFAB uses JSON Web Tokens (JWT) to protect private API endpoints.

1. The client sends a request to a protected endpoint.
2. The client includes the JWT in the Authorization header.
3. The authentication middleware extracts the token.
4. The middleware verifies the token.
5. It checks the user's identity and session information.
6. The corresponding session is checked in PostgreSQL.
7. If the token is invalid, expired, or the session has been revoked, access is denied.
8. If authentication succeeds, the user's information is attached to the request.
9. The request continues to the appropriate controller.

Example Authorization header:

Authorization: Bearer YOUR_JWT_TOKEN

6. User Profile Management Workflow

This workflow explains how users manage their personal profile information.

1. An authenticated user sends a request to view or update their profile.
2. The authentication middleware verifies the user's session.
3. For profile updates, the user validator checks the submitted fields.
4. The user controller receives the request.
5. The user service retrieves or updates the user's record in PostgreSQL.
6. The backend returns the updated profile information or the requested profile.
Users can manage supported profile information, including their username, first name, last name, date of birth, phone number, biography, and profile picture.

7. User Search Workflow

This workflow allows users to find other registered users.

1. An authenticated user submits a search term.
2. The authentication middleware verifies the user.
3. The search validator checks the search term.
4. The user controller passes the request to the user service.
5. The service searches usernames and email addresses in PostgreSQL.
6. The current user's account is excluded from the results.
7. A maximum of 20 matching users is returned.

8. Private Conversation Creation Workflow

This workflow explains how one user starts a direct conversation with another user without AI intervention.

1. The authenticated user selects another registered user.
2. The client sends a request containing the conversation type and recipient ID.
3. The authentication middleware verifies the requesting user.
4. The conversation controller passes the details to the conversation service.
5. The service checks that the recipient exists.
6. The service rejects attempts to create a conversation with oneself.
7. The service checks whether either participant has blocked the other.
8. The service checks whether a private conversation already exists between the two users.
9. If an existing conversation is found, it is returned.
10. Otherwise, a new private conversation is created in PostgreSQL.
11. The conversation information is returned to the client.

9. Direct Messaging Workflow

This workflow explains how two users exchange messages.

1. A user opens an existing private conversation.
2. The user writes a message and submits it.
3. The request reaches the message endpoint.
4. The authentication middleware verifies the sender.
5. The message validator checks the submitted content.
6. The message controller passes the request to the message service.
7. The service verifies that the conversation exists and that the sender is a participant.
8. The service checks whether either participant has blocked the other.
9. If the checks succeed, the message is saved in PostgreSQL.
10. The conversation's update timestamp is refreshed.
11. The backend returns the saved message to the client.
12. The other participant can retrieve the message through the conversation's message-history endpoint.

Important: CONFAB currently uses REST API requests for messaging. It does not use Socket.IO for real-time message delivery.

10. Message Retrieval Workflow

This workflow explains how users retrieve messages from a private conversation.

1. An authenticated user requests messages using a conversation ID.
2. The authentication middleware verifies the user.
3. The message controller passes the request to the message service.
4. The service checks that the conversation exists and that the user is a participant.
5. The service retrieves the messages associated with the conversation.
6. Messages are arranged in chronological order.
7. The messages are returned to the client.

11. Message Read Status Workflow

This workflow explains how a user marks another participant's message as read.

1. The authenticated user sends a request containing the message ID.
2. The authentication middleware verifies the user.
3. The message controller passes the request to the message service.
4. The service finds the message and its conversation.
5. The service verifies that the user belongs to the conversation.
6. The service checks that the user is not marking their own message as read.
7. If the checks succeed, the message's "isRead" field is updated to "true".
8. The backend returns a success response.

12. AI Conversation Creation and Messaging Workflow

This workflow explains how users interact with the CONFAB AI assistant through the Groq API.
1. An authenticated user submits a message to the AI chat endpoint.
2. The authentication middleware verifies the user.
3. The AI message validator checks the submitted content and optional conversation ID.
4. The AI controller passes the request to the Groq service.
5. The service checks whether the supplied AI conversation belongs to the authenticated user.
6. If no conversation ID is supplied, the service creates a new AI conversation.
7. The user's message is saved in PostgreSQL.
8. The service retrieves the latest 20 messages to provide conversation context.
9. The messages are converted into the format expected by the Groq API.
10. The service sends the conversation context to the Groq API.
11. Groq processes the request and generates an AI response.
12. The AI response is saved in PostgreSQL.
13. The conversation's update timestamp is refreshed.
14. The backend returns the AI response to the client.

Important: A valid Groq API key is required for live AI responses. If the external API request fails, the backend returns an appropriate error response.

13. AI Conversation History Workflow

This workflow explains how users retrieve previous AI conversations.

1. An authenticated user requests the history of an AI conversation.
2. The authentication middleware verifies the user.
3. The AI controller passes the conversation ID and user ID to the Groq service.
4. The service checks that the conversation exists.
5. It verifies that the conversation belongs to the authenticated user and is an AI conversation.
6. The service retrieves the conversation messages from PostgreSQL.
7. The messages are arranged in chronological order.
8. The conversation history is returned to the client.

14. User Blocking Workflow

This workflow explains how a user blocks another user.

1. An authenticated user submits a block request containing the target user's ID.
2. The authentication middleware verifies the requesting user.
3. The block validator checks the target ID.
4. The block controller passes the request to the block service.
5. The service checks that the user is not attempting to block themselves.
6. The service checks whether the target user exists.
7. The service checks whether a block record already exists.
8. If the checks succeed, a new block record is saved in PostgreSQL.
9. The backend returns a success response.

15. User Unblocking Workflow

This workflow explains how a user removes a block.

1. An authenticated user submits an unblock request.
2. The authentication middleware verifies the user.
3. The unblock validator checks the target user ID.
4. The block controller calls the block service.
5. The service searches for the block record belonging to the requesting user and target user.
6. If the record exists, it is deleted.
7. The backend returns a success response.

16. Blocked Users Retrieval Workflow

This workflow explains how a user views their blocked users.

1. The authenticated user requests their blocked users list.
2. The authentication middleware verifies the user.
3. The block controller calls the block service.
4. The service retrieves block records created by the authenticated user.
5. The associated blocked user information is included.
6. The list is returned to the client.

17. Block Status Checking Workflow

This workflow explains how a user checks whether they have blocked another user.

1. The authenticated user sends a request containing the target user's ID.
2. The authentication middleware verifies the user.
3. The block validator checks the target ID.
4. The block controller calls the block service.
5. The service checks for a block record where the authenticated user is the blocker.
6. The backend returns whether the target user is blocked by the authenticated user.

Note: The block-status endpoint checks the direction from the authenticated user to the target user. Conversation creation and messaging separately check whether either participant has blocked the other.

18. Logout Workflow

This workflow explains how a user logs out of CONFAB.
1. The authenticated user sends a logout request.
2. The authentication middleware verifies the JWT and session.
3. The authentication controller passes the user's ID and session ID to the authentication service.
4. The service finds the current session.
5. The session is marked as revoked in PostgreSQL.
6. The backend returns a logout response.
7. The revoked session can no longer be used to access protected endpoints.

19. Change Password Workflow

This workflow explains how an authenticated user changes their password.

1. The user submits their current password and new password.
2. The authentication middleware verifies the user's session.
3. The password validator checks both password fields and the new password requirements.
4. The authentication controller passes the information to the authentication service.
5. The service verifies the current password against the stored hash.
6. The service rejects the request if the new password is the same as the current password.
7. The new password is hashed.
8. The password hash is updated in PostgreSQL.
9. Existing user sessions are revoked.
10. The backend returns a success response.

20. Error Handling Workflow

CONFAB uses centralized error handling to manage errors consistently.

1. An API request reaches a route.
2. Middleware, controllers, or services process the request.
3. If an error occurs, it is passed to the error-handling middleware.
4. The error middleware determines the appropriate HTTP status code and message.
5. A JSON error response is returned to the client.

Examples of errors include:

- Invalid request data.
- Missing or invalid authentication token.
- Expired or revoked user session.
- User account not found.
- Duplicate username or email.
- Conversation not found.
- Unauthorized conversation access.
- Message validation failure.
- Attempt to message a user who has blocked or been blocked by the sender.
- External Groq API failure.
- Internal server error.

21. Database Workflow

PostgreSQL stores the information required by CONFAB.

The main database tables include:

- "users" – Stores registered user information.
- "user_sessions" – Stores user login sessions and their status.
- "conversations" – Stores private and AI conversation information.
- "messages" – Stores user and AI messages.
- "blocks" – Stores relationships between users who block one another.

Sequelize models define the table structures and relationships. Services use these models to create, retrieve, update, and delete records.

22. External API Integration Workflow

CONFAB integrates with the Groq API to provide AI-powered responses.

1. The user submits a message through the AI endpoint.
2. The backend validates the request.
3. The Groq service prepares the conversation context.
4. The backend sends the request to Groq using the configured API key and model.
5. Groq processes the request.
6. Groq returns an AI-generated response.
7. The backend saves the response in PostgreSQL.
8. The response is returned to the client.

The Groq API is an external service. It is separate from the CONFAB PostgreSQL database.

23. Security Workflow

CONFAB uses several security measures to protect user accounts and application data.

- Passwords are hashed before storage.
- JWT authentication protects private endpoints.
- User sessions are stored and checked in PostgreSQL.
- Revoked and expired sessions are rejected.
- Request validators check incoming data.
- Helmet provides HTTP security headers.
- CORS controls cross-origin access according to the configured policy.
- Authentication routes use rate limiting outside the test environment.
- Sensitive configuration values are stored in environment variables.
- Error handling provides consistent API responses.

24. Conclusion

The CONFAB backend follows a structured workflow that separates routing, validation, authentication, controllers, services, models, and database operations.

PostgreSQL manages persistent application data, while the Groq API provides AI-powered responses.
The system supports account management, private user-to-user communication, AI conversations, message history, read status, and user blocking through REST API endpoints.