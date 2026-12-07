CONFAB Testing Documentation

1. Introduction

This document explains the testing process used to verify the functionality, reliability, and correctness of the CONFAB backend system.

Testing is performed to ensure that the backend endpoints work correctly, valid requests are processed successfully, invalid requests are rejected, and application errors are handled appropriately.

CONFAB uses automated tests to verify its authentication, user management, conversation management, messaging, AI integration, and user blocking features.

2. Testing Objectives

The main objectives of testing CONFAB are to:

- Verify that users can register and log in successfully.
- Ensure that authentication protects private API endpoints.
- Confirm that user profiles can be retrieved and updated.
- Verify that users can search for other registered users.
- Ensure that private conversations are created correctly.
- Confirm that users can send and retrieve messages.
- Verify that messages can be marked as read.
- Test AI conversation functionality.
- Confirm that users can block and unblock other users.
- Ensure that invalid requests return appropriate error responses.
- Verify that database operations work correctly.

3. Testing Tools and Technologies

The following tools and technologies are used for testing CONFAB:

Tool| Purpose
Node.js Test Runner| Runs automated tests using "node:test".
Node.js Assert| Checks whether actual results match expected results.
Supertest| Sends HTTP requests to the Express application during testing.
PostgreSQL| Stores test data.
Sequelize| Manages database models and test database operations.
Groq API Mocking| Simulates AI API responses during tests without depending on live API requests.

4. Testing Environment

CONFAB uses a separate PostgreSQL database for testing.

The development database is:

"confab_db"

The test database is:

"confab_test_db"

The test database is kept separate from the development database to prevent automated tests from accidentally modifying normal development data.

Before tests run, the test setup verifies the configured test database and the actual connected database.

The test environment synchronizes the database tables before executing the tests.

5. Types of Testing

5.1 Unit Testing

Unit testing checks individual functions and application logic to ensure they behave as expected.

Examples include:

- Password validation.
- Password comparison.
- Token generation.
- Service-level business logic.
- Request validation.

5.2 Integration Testing

Integration testing checks whether different parts of the backend work correctly together.

Examples include:

- Routes communicating with controllers.
- Controllers communicating with services.
- Services interacting with PostgreSQL.
- Authentication middleware protecting API endpoints.
- Sequelize models interacting with the database.

5.3 API Testing

API testing verifies that the REST API endpoints return the expected HTTP status codes and response data.

Examples include:

- User registration.
- User login.
- Profile updates.
- Conversation creation.
- Message sending.
- AI messaging.
- User blocking.

5.4 Negative Testing

Negative testing verifies how the system responds to invalid requests and unexpected situations.

Examples include:

- Registering with an existing email address.
- Logging in with an incorrect password.
- Accessing protected routes without authentication.
- Sending an empty message.
- Creating a conversation with a nonexistent user.
- Attempting to block oneself.
- Sending messages when communication is blocked.

6. Test Organization

Automated test files are stored in the "tests/" directory.

The test files cover different parts of the application, including:

- "auth.test.js" – Authentication tests.
- "user.test.js" – User management tests.
- "conversation.test.js" – Conversation tests.
- "message.test.js" – Messaging tests.
- "ai.test.js" – AI integration tests.
- "block.test.js" – User blocking tests.
- "testSetup.js" – Test database configuration and setup.

7. Test Execution
Tests are executed using the Node.js test runner.

The command used is:

npm test

The test script is configured to run tests sequentially to reduce conflicts when multiple tests interact with the same database.

8. Test Cases

8.1 Authentication Test Cases

The authentication tests verify that:

- A new user can register successfully.
- Registration rejects invalid usernames.
- Registration rejects invalid email addresses.
- Registration rejects weak passwords.
- Registration rejects duplicate usernames.
- Registration rejects duplicate email addresses.
- A registered user can log in.
- Login rejects incorrect credentials.
- Logout revokes the current session.
- Password changes require the correct current password.
- Password changes reject invalid new passwords.
- Protected endpoints reject unauthenticated requests.

8.2 User Management Test Cases

The user management tests verify that:

- An authenticated user can retrieve their profile.
- A user can update their profile.
- Invalid profile information is rejected.
- Users can search for other users.
- Search results exclude the authenticated user.
- Users can check username availability.
- Users can check email availability.
- Users can retrieve another user's public profile.

8.3 Conversation Test Cases

The conversation tests verify that:

- A user can create a private conversation.
- A user can create an AI conversation.
- A private conversation requires a valid recipient.
- A user cannot create a conversation with themselves.
- A conversation cannot be created with a nonexistent recipient.
- Duplicate private conversations are prevented.
- Users can retrieve their conversations.
- Users cannot access conversations they do not belong to.

8.4 Messaging Test Cases

The messaging tests verify that:

- A user can send a message in a private conversation.
- Users can retrieve conversation messages.
- Empty messages are rejected.
- Messages containing only spaces are rejected.
- Users cannot send messages in conversations they do not belong to.
- Users cannot send messages when either participant has blocked the other.
- A user can mark another participant's message as read.
- A user cannot mark their own message as read.

8.5 AI Integration Test Cases

The AI tests verify that:

- An authenticated user can send a message to the AI assistant.
- An AI conversation is created when needed.
- AI messages are saved in PostgreSQL.
- AI responses are saved in PostgreSQL.
- Conversation history can be retrieved.
- Users cannot retrieve another user's AI conversation.
- Invalid AI messages are rejected.
- Groq API failures are handled appropriately.

8.6 Blocking Test Cases

The blocking tests verify that:

- A user can block another user.
- A user cannot block themselves.
- A user cannot block a nonexistent account.
- Duplicate block requests are rejected.
- A user can unblock another user.
- A user can retrieve their blocked users list.
- A user can check whether they have blocked another user.
- Communication is restricted when either participant has blocked the other.

9. Expected Test Results

Each test checks whether the actual result matches the expected result.

Examples of expected HTTP status codes include:

Scenario| Expected Status
Successful registration| 201
Successful login| 200
Successful profile retrieval| 200
Successful conversation creation| 201
Successful message sending| 201
Successful AI response| 200
Invalid request data| 400
Missing or invalid authentication| 401
Unauthorized access| 403
Resource not found| 404
Duplicate resource| 409
External Groq API failure| 502

Actual status codes should be checked against the corresponding controller and service implementation.

10. Test Database Safety

The testing environment uses a dedicated database named "confab_test_db".

Before synchronizing tables, the test setup checks that the configured database name and the actual connected database are both the test database.

This prevents the test setup from accidentally clearing the development database.
The development database must not be used for destructive automated test operations.

11. Test Result Reporting

After executing the test command, Node.js displays a summary of the test results.

The summary includes:

- Total number of tests.
- Passed tests.
- Failed tests.
- Cancelled tests.
- Skipped tests.
- Todo tests.
- Total execution duration.

A successful test run should have no unexpected failures.

Any failed test should be investigated and corrected before the project is considered fully tested.

12. Conclusion

Testing is an important part of the CONFAB backend development process.

The combination of automated tests, API testing, integration testing, and negative testing helps verify that the system behaves correctly under different conditions.

Using a separate PostgreSQL test database also protects development data during automated testing.

The testing process helps improve the reliability, security, maintainability, and overall quality of the CONFAB backend system.
