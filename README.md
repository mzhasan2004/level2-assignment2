I developed a modular backend API for managing events, booking tickets and user registration with role-based access control.
Live Deployment
Base URL: https://event-hive-bice-nu.vercel.app/
API URL: https://event-hive-bice-nu.vercel.app/api/v1/
GitHub Repository
https://github.com/mzhasan2004/level2-assignment2

Technical Interview Videos
Question 1 – JWT Authentication Flow
[Watch Video](https://drive.google.com/file/d/10BSF5CsWVHOvshkg7lpbTciIBWYEDjLt/view?usp=sharing)
Question 5 – Centralized Error Handling
[Watch Video](https://drive.google.com/file/d/1HjvcR7cSgf05J4pTnhfm4mK4Cj1vapbu/view?usp=sharing)

Technology Stack
• Node.js
• TypeScript
• Express.js 5
• PostgreSQL
• pg (PostgreSQL Pool)
• JSON Web Token (JWT)
• bcrypt

Features
• User registration and login
• Password hashing using bcrypt
• JWT authentication
• Role-based authorization (attendee and organizer)
• Create, retrieve, update, and delete events
• Search events by title or description
• Book event tickets
• Automatic seat availability management
• View personal booking history
• Cancel bookings and restore available seats
• Centralized error handling
• Parameterized SQL queries to prevent SQL injection

Project Setup

1. Clone the repository
   git clone YOUR_GITHUB_REPOSITORY_URL
2. Navigate to the project
   cd EventHive
3. Install dependencies
   npm install
4. Configure environment variables
   Create a .env file in the project root:
   PORT=5000
   DATABASE_URL=your_postgresql_connection_string
   JWT_SECRET=your_secret_key
   JWT_EXPIRES_IN=7d
5. Run the development server
   npx tsx src/server.ts
   The API will be available at:
   http://localhost:5000/api/v1/
   Base URL: http://localhost:5000

Environment Variables
Variable Description
PORT Server port
DATABASE_URL PostgreSQL database connection string
JWT_SECRET Secret key used for JWT
JWT_EXPIRES_IN JWT expiration time

API Documentation
All endpoints use the base URL:
/api/v1
Authentication

1. Register User
   • Method: POST
   • Endpoint: /auth/signup
   • Access: Public
   Request body:
   {
   "name": "Sarah Connor",
   "email": "sarah@example.com",
   "password": "securePassword123",
   "role": "attendee"
   }

2. Login User
   • Method: POST
   • Endpoint: /auth/login
   • Access: Public
   Request body:
   {
   "email": "sarah@example.com",
   "password": "securePassword123"
   }
   Returns a JWT token and user information.
   Events

3. Create Event
   • Method: POST
   • Endpoint: /events
   • Access: Organizer only
   • Authentication: Required
   Request body:
   {
   "title": "TypeScript Workshop",
   "description": "Learn advanced TypeScript",
   "category": "tech",
   "date": "2027-01-10T10:00:00.000Z",
   "location": "Dhaka",
   "total_seats": 50,
   "price": 1500
   }

4. Get All Events
   • Method: GET
   • Endpoint: /events
   • Access: Public
   Optional search:
   /events?search=TypeScript

5. Get Single Event
   • Method: GET
   • Endpoint: /events/:id
   • Access: Public

6. Update Event
   • Method: PATCH
   • Endpoint: /events/:id
   • Access: Event-owning organizer only
   • Authentication: Required
   Example request body:
   {
   "title": "Advanced TypeScript Workshop",
   "total_seats": 60
   }

7. Delete Event
   • Method: DELETE
   • Endpoint: /events/:id
   • Access: Event-owning organizer only
   • Authentication: Required
   Events with confirmed bookings cannot be deleted.
   Bookings

8. Book Event Tickets
   • Method: POST
   • Endpoint: /bookings
   • Access: Authenticated attendee or organizer
   • Authentication: Required
   Request body:
   {
   "event_id": 1,
   "tickets_booked": 2
   }
   Organizers cannot book tickets for their own events.

9. Get User Bookings
   • Method: GET
   • Endpoint: /bookings
   • Access: Authenticated users
   • Authentication: Required
   Returns the authenticated user's booking history.

10. Cancel Booking
    • Method: PATCH
    • Endpoint: /bookings/:id/cancel
    • Access: Booking owner only
    • Authentication: Required
    Cancelling a booking restores the available seats.

    Authentication Header
    Protected endpoints require a JWT token in the Authorization header.
    Authorization: Bearer YOUR_JWT_TOKEN
    The API also accepts the token without the Bearer prefix.

    HTTP Status Codes
    • 200 – Successful operation
    • 201 – Resource created
    • 400 – Invalid input or business rule violation
    • 401 – Missing or invalid authentication
    • 403 – Insufficient permissions
    • 404 – Resource not found
    • 409 – Resource conflict
    • 500 – Internal server error

    Database
    PostgreSQL is used for data storage.
    The application uses three main tables:
    • users
    • events
    • bookings

    Database operations use parameterized SQL queries through the native pg Pool driver.
    Security
    • Passwords are hashed using bcrypt.
    • JWT is used for authentication.
    • Role-based authorization protects restricted endpoints.
    • Parameterized SQL queries help prevent SQL injection.
    • Centralized error handling manages application errors.
    • Sensitive information such as passwords and database credentials is not exposed in API responses or committed to GitHub.
