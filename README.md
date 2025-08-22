# HR Candidate Tracker System

A web-based HR Dashboard built using the MERN Stack that allows HR managers to upload candidate details via Excel, manage calling statuses, and generate daily summary reports.

# Features

### 1. Excel Upload
- Upload `.xlsx` file from the frontend.
- Parse and store each row in MongoDB as a candidate document.
- Supports fields:
  - Name
  - Phone
  - Email
  - Skills
  - Location

### 2. Candidate Management Dashboard
- Searchable, paginated table of uploaded candidates.
- Update candidate status:
  - Shortlisted
  - Rejected
  - Interested
  - Not Connected

### 3. Daily Report Summary
- Track:
  - Total calls made today
  - Connected vs Not Connected
  - Shortlisted count
  - Rejected count
- Visualize data as a table or bar chart.

### 4. Authentication
- Simple HR login.
- Protect dashboard routes.

### Additional Features
- Export filtered candidate list to Excel.
- Filter by status.
- Bulk status update.

## Tech Stack

Frontend:
- React.js
- Axios
- Chart.js / Recharts (for graphs)
- XLSX (for Excel handling)

Backend:
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- Multer (for file uploads)
- XLSX (for parsing Excel files)
- Moment.js (for date handling)
- JSON Web Token (JWT) for authentication
- bcrypt.js (for password hashing)

# Installation & Setup
Follow these steps to get the project up and running on your local machine.

## Prerequisites

Make sure you have the following installed on your system:
* [Node.js](https://nodejs.org/en/) 
* [npm](https://www.npmjs.com/) 
* [Git](https://git-scm.com/)

### 1. Clone the Repository 

# First, clone the project from GitHub:

  git clone <projectURl>

### 2. Environment variable setup
# .env file for the backend

# Server Port
PORT=5000

# MongoDB Connection String
MONGO_URI=<your_mongodb_connection_string>

# JSON Web Token Secret
JWT_SECRET=<your_super_secret_key> 

### 3. Backend setup
# Go to the backend folder from the root directory
cd backend

# Install dependencies
npm install

### 3. Frontend setup
# Go to the frontend folder from the root directory
cd frontend

# Install dependencies
npm install

### 4. Running the Application

# To start the backend server:
  Navigate to the /backend directory and run: npm start

# To start the frontend development server:
  Navigate to the /frontend directory and run: npm start

### NOTE: While uploading an excel file it should mandatory have following columns in same casing
  - Name 
  - Phone
  - Email
  - Experience
  - Skills 
  - Location
  - Status
  - Notes 