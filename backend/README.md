# Project Submission & Evaluation Portal - Backend

A comprehensive backend API for managing project submissions and evaluations with role-based access control.

## 🚀 Features

- **Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (Student, Evaluator, Admin)
  - Secure password hashing with bcrypt

- **Student Features**
  - Submit projects with file uploads
  - Track submission status
  - View evaluation feedback and scores
  - Update/delete pending projects

- **Evaluator Features**
  - View all submitted projects
  - Evaluate projects with detailed criteria
  - Provide feedback and improvement suggestions
  - Track evaluation history

- **Admin Features**
  - User management (CRUD operations)
  - Dashboard with statistics
  - Generate reports
  - Monitor all projects and evaluations

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## ⚙️ Installation

1. **Clone the repository**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the backend directory:
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/project-portal
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRE=7d
   MAX_FILE_SIZE=10485760
   UPLOAD_PATH=./uploads
   ```

4. **Start MongoDB**
   
   Make sure MongoDB is running on your system:
   ```bash
   # Windows (if installed as service)
   net start MongoDB
   
   # Or run manually
   mongod
   ```

5. **Run the server**
   
   Development mode with auto-restart:
   ```bash
   npm run dev
   ```
   
   Production mode:
   ```bash
   npm start
   ```

The server will start on `http://localhost:5000`

## 📁 Project Structure

```
backend/
├── models/
│   ├── User.js          # User schema (students, evaluators, admins)
│   ├── Project.js       # Project submission schema
│   └── Evaluation.js    # Evaluation schema
├── routes/
│   ├── auth.js          # Authentication routes
│   ├── student.js       # Student-specific routes
│   ├── evaluator.js     # Evaluator-specific routes
│   ├── admin.js         # Admin-specific routes
│   └── project.js       # Project management routes
├── middleware/
│   ├── auth.js          # JWT authentication & authorization
│   └── upload.js        # File upload configuration
├── uploads/             # Uploaded files directory
├── .env.example         # Environment variables template
├── package.json         # Dependencies and scripts
├── server.js            # Main server file
└── README.md           # This file
```

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (Protected)

### Student Routes
- `POST /api/student/submit` - Submit new project (Protected, Student)
- `GET /api/student/projects` - Get all student's projects (Protected, Student)
- `GET /api/student/project/:id` - Get single project (Protected, Student)
- `PUT /api/student/project/:id` - Update project (Protected, Student)
- `DELETE /api/student/project/:id` - Delete project (Protected, Student)

### Evaluator Routes
- `GET /api/evaluator/projects` - Get all projects for evaluation (Protected, Evaluator)
- `GET /api/evaluator/project/:id` - Get single project details (Protected, Evaluator)
- `POST /api/evaluator/evaluate/:projectId` - Submit evaluation (Protected, Evaluator)
- `GET /api/evaluator/my-evaluations` - Get evaluator's evaluations (Protected, Evaluator)
- `PUT /api/evaluator/evaluation/:id` - Update evaluation (Protected, Evaluator)

### Admin Routes
- `GET /api/admin/dashboard` - Get dashboard statistics (Protected, Admin)
- `GET /api/admin/users` - Get all users (Protected, Admin)
- `GET /api/admin/user/:id` - Get single user (Protected, Admin)
- `PUT /api/admin/user/:id` - Update user (Protected, Admin)
- `DELETE /api/admin/user/:id` - Delete user (Protected, Admin)
- `GET /api/admin/reports` - Generate reports (Protected, Admin)

### Project Routes
- `GET /api/projects` - Get all projects with filters (Protected)
- `GET /api/projects/:id` - Get single project (Protected)
- `GET /api/projects/search/:query` - Search projects (Protected)

### Health Check
- `GET /api/health` - Check API status (Public)

## 📝 Request Examples

### Register User
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student",
  "department": "Computer Science",
  "rollNumber": "CS2024001"
}
```

### Login
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Submit Project
```bash
POST http://localhost:5000/api/student/submit
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: multipart/form-data

{
  "title": "E-Commerce Platform",
  "description": "A full-stack e-commerce application",
  "category": "Web Development",
  "githubLink": "https://github.com/username/project",
  "demoLink": "https://demo.example.com",
  "files": [file1, file2]
}
```

### Evaluate Project
```bash
POST http://localhost:5000/api/evaluator/evaluate/PROJECT_ID
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "criteria": {
    "innovation": 18,
    "implementation": 22,
    "functionality": 23,
    "documentation": 13,
    "presentation": 14
  },
  "feedback": "Excellent work overall!",
  "strengths": "Great UI/UX design and clean code",
  "improvements": "Could improve error handling"
}
```

## 🔒 Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

Get the token from the login/register response and include it in subsequent requests.

## 📊 Evaluation Criteria

Projects are evaluated on a 100-point scale:

- **Innovation** (0-20 points): Originality and creativity
- **Implementation** (0-25 points): Code quality and structure
- **Functionality** (0-25 points): Features and performance
- **Documentation** (0-15 points): Code comments and README
- **Presentation** (0-15 points): UI/UX and demo

**Grading Scale:**
- A+: 90-100
- A: 85-89
- B+: 80-84
- B: 70-79
- C: 60-69
- D: 50-59
- F: Below 50

## 🛠️ Technologies Used

- **Node.js** - Runtime environment
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File uploads
- **express-validator** - Input validation
- **dotenv** - Environment variables

## 🐛 Troubleshooting

**MongoDB Connection Error:**
- Ensure MongoDB is running
- Check the MONGODB_URI in .env file
- Verify MongoDB port (default: 27017)

**File Upload Error:**
- Check MAX_FILE_SIZE in .env
- Ensure uploads directory exists and is writable
- Verify file type is allowed

**Authentication Error:**
- Check if JWT_SECRET is set in .env
- Verify token is valid and not expired
- Ensure Authorization header format: `Bearer TOKEN`

## 📧 Contact

For questions or support:
- Email: srijaisree252@gmail.com
- Phone: +91 80152 87996

## 📄 License

ISC License - Created by Sriram

---

**Note:** Remember to change the JWT_SECRET in production and never commit the `.env` file to version control!
