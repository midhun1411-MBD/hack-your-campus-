# 🎓 PROJECT SUBMISSION & EVALUATION PORTAL
## Full Stack Web Application

---

## 🚀 QUICK START (Easy Method)

**Double-click this file:**
```
START-HERE.bat
```

That's it! The application will launch automatically.

---

## ⚡ MANUAL START (Step by Step)

### 1. Start Backend Server
```powershell
cd backend
node server.js
```

Keep this terminal window OPEN!

### 2. Open Frontend
```powershell
# Double-click index.html
# OR
start index.html
```

---

## ✅ VERIFY IT'S WORKING

### Option 1: Check the Frontend
- Open `index.html` in your browser
- Look at the header - you should see **🟢 Online**
- If you see **🔴 Offline**, the backend is not running

### Option 2: Run Connection Test
- Open `test-connection.html` in your browser
- Click "Test Backend Connection"
- Should show "✅ Backend is ONLINE!"

### Option 3: Test with curl
```powershell
curl http://localhost:5000/api/health
```
Should return: `{"status":"OK",...}`

---

## 📚 HOW TO USE

### 1. Register a New User
- Click "Register" button
- Fill in:
  - Name
  - Email
  - Password (min 6 characters)
  - Role: **Student** / **Evaluator** / **Admin**
  - Department
- Click Register

### 2. Login
- Click "Login" button
- Enter your email and password
- You'll see your dashboard based on your role

### 3. Role-Specific Features

#### 📖 **Student Dashboard**
- Submit new projects
- Upload files (documents, code, images)
- Track submission status
- View grades and feedback
- See evaluation scores

#### 👨‍🏫 **Evaluator Dashboard**
- View all submitted projects
- Evaluate projects with detailed criteria:
  - Innovation (0-20 points)
  - Implementation (0-25 points)
  - Functionality (0-25 points)
  - Documentation (0-15 points)
  - Presentation (0-15 points)
- Provide feedback and suggestions
- Track evaluation history

#### 👑 **Admin Dashboard**
- View system statistics
- Manage users (create, update, delete)
- Generate reports
- Monitor all projects and evaluations
- See grade distribution

---

## 🔧 TROUBLESHOOTING

### ❌ Backend shows "Offline" (🔴)

**Solution:**
```powershell
cd backend
node server.js
```
Keep the window open.

---

### ❌ Port 5000 already in use

**Solution:**
```powershell
# Find the process
netstat -ano | findstr :5000

# Kill it (replace PID with the actual number)
taskkill /F /PID [PID]

# Restart backend
cd backend
node server.js
```

---

### ❌ MongoDB connection error

**Solution 1:** Start MongoDB service
```powershell
net start MongoDB
```

**Solution 2:** Run MongoDB manually
```powershell
mongod
```

**Solution 3:** Install MongoDB
Download from: https://www.mongodb.com/try/download/community

**Note:** The application will still work without MongoDB for basic testing, but database features won't work.

---

### ❌ Cannot register users / Database errors

**Cause:** MongoDB is not running

**Solution:** Start MongoDB (see above)

---

### ❌ CORS errors in browser console

**Cause:** Backend CORS is misconfigured

**Solution:** The backend already has CORS enabled. Make sure you're accessing the frontend via file:// protocol or localhost.

---

## 📁 PROJECT STRUCTURE

```
HACK YOUR CAMPUS/
│
├── START-HERE.bat          ← Double-click to launch everything
├── index.html              ← Main frontend application
├── frontend.html           ← Static demo page (animated)
├── api.js                  ← API communication layer
├── test-connection.html    ← Connection diagnostic tool
├── HOW-TO-RUN.txt         ← Text instructions
│
└── backend/
    ├── server.js           ← Express server
    ├── package.json        ← Dependencies
    ├── .env                ← Configuration
    │
    ├── models/             ← Database schemas
    │   ├── User.js
    │   ├── Project.js
    │   └── Evaluation.js
    │
    ├── routes/             ← API endpoints
    │   ├── auth.js
    │   ├── student.js
    │   ├── evaluator.js
    │   ├── admin.js
    │   └── project.js
    │
    └── middleware/         ← Auth & file uploads
        ├── auth.js
        └── upload.js
```

---

## 🌐 API ENDPOINTS

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Student
- `POST /api/student/submit` - Submit project
- `GET /api/student/projects` - Get my projects
- `GET /api/student/project/:id` - Get project details
- `PUT /api/student/project/:id` - Update project
- `DELETE /api/student/project/:id` - Delete project

### Evaluator
- `GET /api/evaluator/projects` - Get all projects
- `POST /api/evaluator/evaluate/:id` - Submit evaluation
- `GET /api/evaluator/my-evaluations` - Get my evaluations

### Admin
- `GET /api/admin/dashboard` - Get statistics
- `GET /api/admin/users` - Get all users
- `GET /api/admin/reports` - Generate reports

### Health Check
- `GET /api/health` - Check if backend is running

---

## 🛠️ TECHNOLOGY STACK

### Frontend
- HTML5, CSS3, JavaScript (Vanilla)
- Animated UI with glassmorphism effects
- Responsive design
- LocalStorage for authentication

### Backend
- Node.js + Express.js
- MongoDB + Mongoose
- JWT authentication
- bcryptjs for password hashing
- Multer for file uploads
- CORS enabled

---

## 📧 SUPPORT

**Email:** srijaisree252@gmail.com  
**Phone:** +91 80152 87996

---

## 🎯 TESTING CREDENTIALS

Create your own users, or use these test roles:

**Student:**
- Register with role: "student"
- Submit projects and track status

**Evaluator:**
- Register with role: "evaluator"
- Review and grade projects

**Admin:**
- Register with role: "admin"
- Access full system management

---

## 📊 GRADING SCALE

- **A+:** 90-100 points
- **A:** 85-89 points
- **B+:** 80-84 points
- **B:** 70-79 points
- **C:** 60-69 points
- **D:** 50-59 points
- **F:** Below 50 points

---

## ⚠️ IMPORTANT NOTES

1. **Keep Backend Running:** Don't close the Node.js terminal window
2. **MongoDB Required:** For full functionality, MongoDB must be running
3. **Port 5000:** Make sure nothing else is using port 5000
4. **File Uploads:** Uploaded files are stored in `backend/uploads/`
5. **Security:** Change JWT_SECRET in production!

---

## 🎉 ENJOY YOUR PROJECT PORTAL!

For more details, check:
- `backend/README.md` - Backend documentation
- `HOW-TO-RUN.txt` - Simple text instructions
- `test-connection.html` - Connection diagnostic tool

---

**Created by:** Sriram  
**Date:** October 31, 2025  
**License:** ISC
