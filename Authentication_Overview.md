# Mindora Authentication Overview

## 1. Introduction
The Mindora app includes an authentication system to manage users and accounts. It allows users to sign up, sign in, verify their email, and reset a forgotten password.

## 2. User Registration
- New users can create an account.
- Users enter their required registration details.
- The system validates the submitted information.
- User information is kept in the PostgreSQL database.

## 3. User Login
- After registering, users can sign in with their credentials.
- The backend verifies the login details.
- Once a user is successfully signed in, they get access to the app.

## 4. Password Security
- User passwords are hashed before being saved in the database.
- Password hashing helps protect user credentials.
- No plaintext passwords are saved in the database.

## 5. JWT Authentication
- The application uses JWT (JSON Web Token) for authentication.
- A token is created when the user signs in successfully.
- The token serves for the authentication of API calls which require it.

## 6. Email OTP Verification
- Users will be sent a one-time password (OTP) by email.
- The user is required to enter this OTP to confirm their email ID.
- Users will be required to enter the received OTP on the verification screen.

## 7. Forgot Password
- Users