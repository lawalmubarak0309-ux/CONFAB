CONFAB API Documentation
1. Introduction
This document describes the REST API endpoints provided by the CONFAB chat application backend.
The API allows registered users to manage their accounts, communicate with other users, interact with the AI assistant, and manage blocked users.
The backend is built with Node.js and Express.js, with PostgreSQL used for data storage.
2. Base URL
For local development, the base URL is:
http://localhost:5000
The API uses JSON for request and response bodies.
3. Authentication
Most API endpoints require authentication.
After successfully registering or logging in, the user receives a JSON Web Token (JWT).
For protected endpoints, include the token in the HTTP request header:
Authorization: Bearer YOUR_TOKEN
Replace YOUR_TOKEN with the token returned by the registration or login endpoint.
4. General API Endpoints

5. Authentication Endpoints
Base route: /api/auth

5.1 Register a User
Endpoint: POST /api/auth/register
Creates a new user account.
Example request body:
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "ExamplePassword123!"
}
Expected success status: 201 Created
5.2 Login
Endpoint: POST /api/auth/login
Authenticates an existing user.
Example request body:
{
  "email": "john@example.com",
  "password": "ExamplePassword123!"
}
Expected success status: 200 OK
A successful login returns the authenticated user's information and an access token.
5.3 Logout
Endpoint: POST /api/auth/logout
Revokes the authenticated user's current session.
Authentication is required.
Expected success status: 200 OK (confirm against the controller response).
5.4 Change Password

Endpoint: "PATCH /api/auth/change-password"

Changes the authenticated user's password.

Authentication is required.

Example request body:

{
  "currentPassword": "OldPassword123!",
  "newPassword": "NewPassword456!"
}

Both fields are required.

The new password must:

- Contain at least 8 characters.
- Contain at least one uppercase letter.
- Contain at least one lowercase letter.
- Contain at least one number.
- Contain at least one special character.

A successful password change also revokes the user's existing sessions.
The request uses the current password and the new password. Refer to the password validator for the exact field names and requirements.
A successful password change also revokes the user's existing sessions.
Authentication is required.
6. User Management Endpoints
Base route: /api/users
All user management routes require authentication.

6.1 Get My Profile
Endpoint: GET /api/users/me
Retrieves the profile of the currently authenticated user.
6.2 Update My Profile
Endpoint: PATCH /api/users/me
Updates permitted profile fields.
Supported fields in the user service include:
username
firstName
lastName
dateOfBirth
phoneNumber
bio
profilePicture
6.3 Search Users

Endpoint: "GET /api/users/search"

Searches for registered users by username or email.

Authentication: Required.

Query Parameter:

- "search" – Search term (2–50 characters).

Example Request:

GET /api/users/search?search=john

Response:
Returns up to 20 matching users. The authenticated user's own account is excluded from the results.
The service excludes the authenticated user from search results and limits results to 20 users.
6.4 Check Username Availability

Endpoint: "GET /api/users/check-username"

Checks whether a username is available for registration or profile updates.

Authentication: Required.

Query Parameter:

- "username" – The username to check (3–30 characters; letters, numbers, and underscores only).

Example Request:

GET /api/users/check-username?username=john_doe

Example Success Response:

{
  "success": true,
  "data": {
    "available": true
  }
}
The exact query parameter name is determined by the username validator.
6.5 Check Email Availability

Endpoint: "GET /api/users/check-email"

Checks whether an email address is already registered.

Authentication: Required.

Query Parameter:

- "email" – A valid email address.

Example Request:

GET /api/users/check-email?email=john@example.com

Example Success Response:

{
  "success": true,
  "data": {
    "available": true
  }
}
The exact query parameter name is determined by the email validator.
6.6 Get Public User Profile
Endpoint: GET /api/users/:userId
Retrieves the public profile of a specified user.
The response excludes the user's password.
7. Conversation Endpoints
Base route: /api/conversations
All conversation endpoints require authentication.

7.1 Create a Private Conversation
Endpoint: POST /api/conversations
Example request body:
{
  "conversationType": "private",
  "recipientId": "RECIPIENT_USER_UUID"
}
Creates a private conversation between two registered users.
The service prevents users from:
Creating a conversation with themselves.
Creating a conversation with a nonexistent user.
Starting a conversation when either participant has blocked the other.
An existing private conversation is returned instead of creating a duplicate.
7.2 Create an AI Conversation
Endpoint: POST /api/conversations
Example request body:
{
  "conversationType": "ai",
  "title": "My AI Conversation"
}
Creates a conversation between the authenticated user and the CONFAB AI assistant.
7.3 Get My Conversations
Endpoint: GET /api/conversations
Retrieves conversations associated with the authenticated user.
7.4 Get a Specific Conversation
Endpoint: GET /api/conversations/:conversationId
Retrieves a conversation and its associated messages.
Only a participant who has access to the conversation can retrieve it.
8. Messaging Endpoints
Base route: /api/messages
All messaging endpoints require authentication.

8.1 Send a Message
Endpoint: POST /api/messages/:conversationId
Example request body:
{
  "content": "Hello, how are you?"
}
Sends a message in an accessible private conversation.
The service checks conversation access and blocking status before creating the message.
Expected success status: 201 Created
8.2 Get Messages
Endpoint: GET /api/messages/:conversationId
Retrieves messages belonging to an accessible private conversation.
Messages are returned in chronological order.
8.3 Mark a Message as Read
Endpoint: PATCH /api/messages/:messageId/read
Marks another participant's message as read.
The service prevents a user from marking their own message as read.
9. AI Assistant Endpoints
Base route: /api/ai
All AI endpoints require authentication.

9.1 Send a Message to the AI Assistant
Endpoint: POST /api/ai/chat
Example request body:
{
  "content": "Explain what an API is."
}
An existing AI conversation can also be specified:
{
  "content": "Explain what an API is.",
  "conversationId": "AI_CONVERSATION_UUID"
}
The backend:
Validates the message.
Creates or verifies the AI conversation.
Saves the user's message.
Retrieves recent conversation messages for context.
Sends the conversation context to the Groq API.
Receives the AI-generated response.
Saves the AI response.
Returns the result to the user.
The AI integration uses the Groq API and requires a valid API key for live responses.
9.2 Get AI Conversation History
Endpoint: GET /api/ai/history/:conversationId
Retrieves the messages belonging to an AI conversation owned by the authenticated user.
10. User Blocking Endpoints
Base route: /api/blocks
All blocking endpoints require authentication.

10.1 Block a User
Endpoint: POST /api/blocks/:userId
Blocks the specified user.
The service prevents self-blocking, checks whether the target user exists, and prevents duplicate block records.
Expected success status: 201 Created
10.2 Unblock a User
Endpoint: DELETE /api/blocks/:userId
Removes an existing block record.
Expected success status: 200 OK
10.3 Get Blocked Users
Endpoint: GET /api/blocks
Retrieves the users blocked by the authenticated user.
10.4 Check Block Status
Endpoint: GET /api/blocks/:userId/status
Checks whether the authenticated user has blocked the specified user.
The result includes an isBlocked boolean value.
11. HTTP Status Codes
The API uses standard HTTP status codes to communicate the result of requests.

The exact status code depends on the operation and the error encountered.
12. Error Response Format
The application uses centralized error middleware to handle errors.
A typical error response has the following structure:
{
  "success": false,
  "message": "Error description"
}
Some errors may include additional information depending on the error handler.
13. Security
The CONFAB API uses several security measures:
JWT-based authentication.
Password hashing before database storage.
Authentication middleware for protected routes.
Session revocation during logout and password changes.
Rate limiting on registration and login endpoints.
Helmet security headers.
Request validation.
Centralized error handling.
14. External API Integration
CONFAB integrates with the Groq API to provide AI-generated responses.
The AI service uses the configured Groq model and sends recent conversation messages as context.
A valid Groq API key must be configured in the environment variables to use live AI responses.
15. Conclusion
The CONFAB REST API provides endpoints for account management, user discovery, private messaging, AI conversations, and user blocking.
The API uses authentication and validation to protect user operations and relies on PostgreSQL for persistent data storage.