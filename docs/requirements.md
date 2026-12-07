QCONFAB – System Requirements

1. Introduction

This document describes the functional and non-functional requirements of the CONFAB chat application backend.

It identifies the features the system must provide and the standards it should maintain to ensure reliable operation.

2. Functional Requirements

Functional requirements describe the operations the system must perform.

2.1 User Authentication

The system shall:

- Allow new users to create accounts.
- Allow registered users to log in.
- Verify user credentials during authentication.
- Hash passwords before storing them in the database.
- Generate authentication tokens for authenticated users.
- Allow users to log out.
- Allow users to change their passwords.
- Manage user sessions.

2.2 User Management

The system shall:

- Allow authenticated users to access their profiles.
- Allow users to update supported profile information.
- Allow users to search for other registered users.

2.3 Conversation Management

The system shall:

- Allow authenticated users to create private conversations.
- Associate conversations with their participating users.
- Allow users to retrieve their conversations.
- Prevent unauthorized users from accessing conversations they do not participate in.

2.4 Messaging

The system shall:

- Allow users to send messages within conversations.
- Store messages in the PostgreSQL database.
- Allow authorized users to retrieve conversation messages.
- Associate messages with their sender and conversation.
- Reject invalid or empty messages.

2.5 AI Integration

The system shall:

- Allow authenticated users to communicate with an AI assistant.
- Send appropriate requests to the Groq API.
- Receive AI-generated responses.
- Maintain AI conversation history.
- Restrict users from accessing another user's AI conversation history.

2.6 User Blocking

The system shall:

- Allow authenticated users to block other users.
- Allow users to unblock previously blocked users.
- Allow users to retrieve their blocked-user list.
- Allow users to check their blocking relationship with another user.
- Apply blocking restrictions to relevant communication operations.

3. Non-Functional Requirements

Non-functional requirements describe how well the system should operate.

3.1 Security

- Passwords must be securely hashed.
- Protected API endpoints must require authentication.
- User input must be validated.
- Users must not access another user's private information without authorization.
- Sensitive configuration values must be stored in environment variables.

3.2 Performance

- API endpoints should respond within a reasonable time.
- Database queries should be handled efficiently.
- External AI requests should be handled without unnecessarily delaying unrelated operations.

3.3 Reliability

- The system should handle invalid requests appropriately.
- Errors should produce meaningful responses.
- Database operations should maintain data consistency.

3.4 Maintainability

- The backend should use a modular folder structure.
- Controllers, services, models, routes, and middleware should have separate responsibilities.
- The code should be readable and organized.

3.5 Scalability

- The application structure should support future feature additions.
- Database relationships should support organized data management.
- The backend should allow future integration with a frontend application.

3.6 Testability

- Important application features should have automated tests.
- Authentication and authorization should be tested.
- Invalid requests and unauthorized access should be tested.
- Database operations should be tested using a separate test database.

4. System Users

The system has two main types of participants:

4.1 Registered Users

Registered users can authenticate, manage their profiles, communicate with other users, manage conversations, block users, and interact with the AI assistant.

4.2 AI Assistant

The AI assistant is an external service accessed through the Groq API. It processes user prompts and provides AI-generated responses.

5. External Dependencies
The system depends on:

- PostgreSQL for database storage.
- Groq API for AI-powered responses.
- Node.js and Express.js for backend execution.

A valid Groq API key is required for live AI functionality.