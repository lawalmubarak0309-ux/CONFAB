CONFAB – Project Overview

1. Project Title

Design and Implementation of an AI-Enabled Chat Application Backend Using Node.js, Express.js, PostgreSQL, and the Groq API.

2. Introduction

CONFAB is a chat application backend designed to provide users with a platform for communicating with one another and interacting with an AI assistant.

The system is developed using Node.js and Express.js, with PostgreSQL serving as its relational database. It also integrates the Groq API to provide AI-powered responses to users.

The backend provides REST API endpoints that allow a frontend application to communicate with the system, manage user accounts, create conversations, exchange messages, and access AI functionality.

3. Background of the Project

Communication applications have become an important part of everyday interaction. Users need platforms that allow them to communicate with other people and access useful information.

CONFAB is designed to combine direct user-to-user messaging with AI-assisted conversations in one backend system.

The application separates ordinary conversations between users from conversations with the AI assistant.

4. Problem Statement

Users of communication platforms may need both direct communication with other people and access to AI assistance.

Developing these capabilities requires a backend system that can manage user accounts, authenticate requests, store conversations and messages, and communicate with an external AI service.

CONFAB addresses these requirements by providing a structured backend that supports user communication and AI-powered interactions.

5. Aim of the Project

The aim of this project is to design and implement a secure and organized chat application backend that supports direct messaging between users and AI-powered conversations through the Groq API.

6. Project Objectives

The objectives are to:

1. Develop user registration and login functionality.
2. Implement secure user authentication and session management.
3. Allow users to create and manage private conversations.
4. Enable users to send and retrieve messages.
5. Store user information, conversations, and messages in PostgreSQL.
6. Implement user blocking functionality.
7. Integrate the Groq API to support AI-powered conversations.
8. Protect backend endpoints using authentication and validation middleware.
9. Test the system to verify that its major functionalities work correctly.

7. Scope of the Project

The project focuses on backend development and includes:

- User registration and authentication.
- User profile management.
- Private user-to-user conversations.
- Sending and retrieving messages.
- AI conversations through the Groq API.
- User blocking functionality.
- Database management using PostgreSQL.
- API validation, error handling, and automated testing.

The project does not include the development of a complete frontend user interface.

8. Technologies Used

Technology| Purpose
Node.js| JavaScript runtime environment
Express.js| Backend web framework
PostgreSQL| Relational database
Sequelize| Object-relational mapping
JWT| User authentication
Groq API| AI-powered responses
bcrypt| Password hashing
Supertest| API testing
Node.js Test Runner| Automated testing

9. Expected Outcome

The expected outcome is a functional backend system that allows users to register, authenticate, communicate with other users, manage conversations, and interact with an AI assistant.

The backend will provide structured API endpoints that can be connected to a frontend application.

10. Project Status

The project has been developed with its core backend functionality and automated tests. Further integration and documentation activities will support its presentation and evaluation.