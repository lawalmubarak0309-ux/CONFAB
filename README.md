# CONFAB

## Project Overview

CONFAB is a chat application backend built with Node.js, Express.js, and PostgreSQL. It supports secure user authentication, private messaging, conversation management, user blocking, and integration with the Groq API for AI-powered conversations.

## Technologies Used

- Node.js
- Express.js
- PostgreSQL
- Sequelize ORM
- JSON Web Token (JWT)
- Groq API
- JavaScript (ES Modules)

## Features

- User registration and login
- Secure password hashing
- JWT authentication
- User profile management
- User search
- Private user-to-user conversations
- Message management
- User blocking and unblocking
- AI-powered conversations through Groq API
- Automated backend tests

## Installation

1. Clone the repository.
2. Open the project folder in VS Code.
3. Install dependencies:

   npm install

4. Create a .env file using .env.example as a guide.
5. Configure your PostgreSQL database.
6. Set the required environment variables.

## Running the Application

Start the backend:

npm run dev

## Running Tests

Run the automated tests:

npm test

The project currently has 98 passing automated tests.

## Database

CONFAB uses PostgreSQL with Sequelize ORM.

The application database and test database are separate.

- Main database: confab_db
- Test database: confab_test_db

## AI Integration

CONFAB includes integration with the Groq API for AI-powered conversations. A valid Groq API key is required to test live AI responses.

## Project Status

Backend development and automated testing are ongoing.