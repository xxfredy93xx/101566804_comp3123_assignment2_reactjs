# COMP3123 Assignment 2 — Employee Management

A React, Express, and MongoDB Atlas app for managing employee records. Users can sign up, log in, add, edit, delete, and search their own employees, and upload profile pictures.

[Live app](https://101566804-comp3123-assignment2-reac.vercel.app/login) · [API health check](https://backend-lake-gamma-37.vercel.app/health)

## Run locally

Set `MONGODB_URI` and `JWT_SECRET` in `backend/.env` using `.env.example` as a guide. Run these in separate terminals:

```bash
cd backend
npm ci
npm start
```

```bash
cd frontend
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Test

Create an account, add an employee, search by department or position, and upload a picture using **Profile picture**. Sign in with a second account to verify it has its own employee list.