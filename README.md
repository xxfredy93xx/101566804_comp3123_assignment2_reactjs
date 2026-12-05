# COMP3123 Assignment 2 — Employee Management

A web app where users can sign up, log in, and manage their own employees. Users can search by department or position and upload profile pictures.

- [Live app](https://101566804-comp3123-assignment2-reac.vercel.app/login)
- [Live API health check](https://backend-lake-gamma-37.vercel.app/health)

## How it works

The React frontend uses Vite, React Router, React Query, and Axios. Axios sends requests to the Express backend, which uses Mongoose to access MongoDB Atlas. Vercel hosts the frontend and backend as separate projects.

- `frontend/` contains login, signup, employee list, add, details, and edit screens.
- `backend/` contains the API routes, controllers, models, and middleware.
- `assignment2.postman_collection.json` contains the API tests.

## Run locally

Clone the repo and open it:

```bash
git clone https://github.com/xxfredy93xx/101566804_comp3123_assignment2_reactjs.git
cd 101566804_comp3123_assignment2_reactjs
cp backend/.env.example backend/.env
```

Fill in `MONGODB_URI` and `JWT_SECRET` in `backend/.env`. From the repo root, start the backend and frontend in separate terminals:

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

## Environment variables

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign and verify tokens |
| `PORT` | Backend port. Defaults to `3001` locally |
| `CORS_ORIGIN` | Allowed frontend URL. Set it to the Vercel frontend URL in production |
| `FRONTEND_ORIGIN` | Older fallback for `CORS_ORIGIN`. The local default is `http://localhost:5173` |
| `VITE_API_URL` | Frontend API URL. Defaults to `http://localhost:3001/api/v1` |
| `VERCEL` | Set by Vercel. The backend uses it to detect the hosted environment |

Set production values in Vercel. Keep `.env` files and secrets out of Git.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | API welcome page |
| GET | `/health` | Returns `{"status":"OK"}` when the backend can connect to MongoDB |
| POST | `/api/v1/user/signup` | Create an account |
| POST | `/api/v1/user/login` | Sign in with username or email and get a JWT |
| GET | `/api/v1/emp/employees` | List your employees |
| POST | `/api/v1/emp/employees` | Add an employee |
| GET | `/api/v1/emp/employees/search` | Search by `department`, `position`, or both |
| GET | `/api/v1/emp/employees/:eid` | View an employee |
| PUT | `/api/v1/emp/employees/:eid` | Update an employee |
| DELETE | `/api/v1/emp/employees?eid=<id>` | Delete an employee |
| PUT | `/api/v1/emp/employees/:eid/profile-picture` | Upload a PNG or JPEG up to 2 MB using the `profilePicture` form field |
| GET | `/api/v1/emp/employees/:eid/profile-picture` | Get the saved picture |

## Login and security

`/login` and `/signup` are public. `/employees`, `/employees/add`, `/employees/:id`, and `/employees/:id/edit` require login. Unknown routes show a Not Found page.

The backend hashes passwords with bcrypt and issues a JWT that expires after one hour. The frontend saves the token in `localStorage`, and Axios sends it as a Bearer token. Sign-out or a protected `401` clears the token and cached employee data. JavaScript running on the site can access `localStorage`.

The backend checks the signed-in user for every employee request. Requests for another user's employee return `404`. It also uses Helmet, CORS, input validation, and a shared limit of 10 signup or login requests per 15 minutes. Picture uploads are checked for file size and PNG or JPEG signatures.

Pictures are stored on employee records in MongoDB Atlas. They survive Vercel redeployments.

## Logs and testing

Request logs include the time, method, URL, status, and duration. Request bodies and authorization headers are excluded. Local logs are in `backend/logs/`. Vercel logs are in the project dashboard.

Import the [Postman collection](assignment2.postman_collection.json). Set `testPassword` in a private Postman environment and run the requests against a test database. Select local files for the picture upload tests.

In the UI, use two accounts to check employee ownership, search, and blocked access to the other user's employee. Also check logout, invalid tokens, failed login, duplicate signup, rate limiting, network errors, and invalid picture uploads.

## Screenshots

[View deployment and test screenshots](docs/screenshots/)

![Postman department search](docs/screenshots/postmansearchdep.png)

## Known limitations

Pictures are uploaded separately from Add and Edit. An oversized picture may show a generic server error. The search form uses one filter at a time, while the API accepts both.