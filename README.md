# Real-Time Board Management Tool (Mini Trello App)

## Overview

This project is a real-time board and task management application inspired by Trello.  
It allows multiple users to collaborate on boards, cards, and tasks with real-time updates.

The application includes a frontend, backend, and Firebase database as required in Coding Challenge #5.

---

## Tech Stack

### Frontend

- Next.js
- React
- Next Router
- React DnD (Drag and Drop)
- Redux Toolkit
- Firebase Firestore (Real-time listeners)
- Cloudinary (image upload and storage)
- Axios
- Tailwind CSS

### Backend

- Node.js
- Express.js
- JWT Authentication
- Nodemailer
- GitHub REST API

### Database

- Firebase (Firestore)

---

## Authentication

- Passwordless authentication using email verification code
- User signs up or signs in with email
- A verification code is sent to the email
- Code is verified and a JWT token is returned

---

## Features

### Board Management

- Create, update, delete boards
- Retrieve all boards for authenticated users
- Invite members to boards
- Accept or decline board invitations via email invitation link or directly within the application.

### Card Management

- Create cards inside boards
- View cards by board or by user
- Update and delete cards
- Real-time updates powered by Firebase Firestore listeners

### Task Management

- Create, update, delete tasks
- Assign members to tasks
- Task statuses:
  - To Do
  - Complete
  - In Progress
- Drag and drop tasks between status columns
- Real-time updates powered by Firebase Firestore listeners

### GitHub Integration

- GitHub OAuth authentication
- Fetch repository information:
  - Branches
  - Pull requests
  - Issues
  - Commits
- Attach GitHub pull requests, commits, or issues to tasks

### User Management

- View user profile information
- Manage and update user account details
- Update user profile avatar using Cloudinary

---

## Project Structure

```
mini-trello-realtime/
├── frontend/
│   ├── app/
│   ├── components/
│   ├── config/
│   ├── services/
│   ├── store/
│   │   └── slices/
│   ├── utils/
│   └── package.json
├── backend/
│   ├── config/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   ├── firebaseAdminConfig.json
│   └── server.js
├── screenshots/
└── README.md
```

## How to Run the Project

### 1. Clone the repository

git clone https://github.com/ngocthb/mini-trello-realtime.git

### 2. Backend Setup

Navigate to the backend directory: **`cd be`**

Install dependencies: **`npm install`**

Create a `.env` file based on `.env.example` and provide the required values:

- Firebase Admin credentials
- Email account credentials (used to send verification codes)
- GitHub OAuth credentials
- JWT secret

Then start the backend server: **`npm run dev`**

### 3. Frontend Setup

Navigate to the frontend directory: **`cd fe`**

Install dependencies: **`npm install`**

Create a `.env` file based on `.env.example` and provide the required values

- API base URL for backend
- Firebase client configuration
- Cloudinary configuration for image upload

Start the frontend development server: **`npm run dev`**
