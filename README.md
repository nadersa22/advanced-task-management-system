# TaskSphere

A simple full-stack task management application built with Node.js, Express, MongoDB, and vanilla JavaScript.

## Features

- Add new tasks
- Mark tasks as complete/incomplete
- Delete tasks
- Filter tasks (All/Active/Completed)
- Clear all completed tasks
- Real-time statistics

## Setup Instructions

1. Clone this repository
2. Navigate to backend folder: `cd backend`
3. Install dependencies: `npm install`
4. Create `.env` file with your MongoDB connection string
5. Start server: `npm run dev`
6. Open `frontend/index.html` in your browser

## Technologies Used

- **Backend:** Node.js, Express.js, MongoDB, Mongoose
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Database:** MongoDB Atlas

## API Endpoints

- **GET** `/todos` → Get all tasks
- **POST** `/todos` → Create new task
- **PUT** `/todos/:id` → Update task
- **DELETE** `/todos/:id` → Delete task

---
