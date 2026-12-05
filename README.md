# COMP3123 Assignment 2 — Employee Management

An employee directory with signup, sign-in, employee CRUD, department and position search, and profile pictures. Each account has its own employee records.

- [Live frontend](https://101566804-comp3123-assignment2-reac.vercel.app/login)
- [Live API health check](https://backend-lake-gamma-37.vercel.app/health)

## Architecture

The React and Vite frontend sends HTTPS requests through Axios to the Express API. The API uses Mongoose to read and write MongoDB Atlas. Vercel hosts the frontend and API as separate projects.

| Path | Contents |
|---|---|
| `frontend/src/` | Routes, React Query state, login, signup, employee list and forms, details, and pictures |
| `backend/` | Express server, routes, controllers, models, and middleware |
| `assignment2.postman_collection.json` | API requests and response checks |

## Run locally

```bash
git clone https://github.com/xxfredy93xx/101566804_comp3123_assignment2_reactjs.git
cd 101566804_comp3123_assignment2_reactjs
cp backend/.env.example backend/.env
```

Fill in the MongoDB connection string and a private JWT secret in `backend/.env`. Then start each app in a separate terminal:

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

Open [http://localhost:5173](http://localhost:5173). To override the default API URL, set `VITE_API_URL` in `frontend/.env.local`. In the frontend folder, `npm run build` checks the production build and `npm run lint` runs ESLint.

### Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `MONGODB_URI` | Backend | Secret MongoDB connection string and database name |
| `JWT_SECRET` | Backend | Secret used to sign and verify JWTs |
| `PORT` | Backend | Local Express port. Defaults to `3001` |
| `CORS_ORIGIN` | Backend | Exact frontend origin. Set it to the production frontend origin in Vercel |
| `FRONTEND_ORIGIN` | Backend | Optional legacy fallback when `CORS_ORIGIN` is unset. The default is `http://localhost:5173` |
| `VERCEL` | Backend | Vercel-provided flag that enables console logging and function startup |
| `VITE_API_URL` | Frontend | Public API base ending in `/api/v1`. Defaults to `http://localhost:3001/api/v1` |

Set production values in the corresponding Vercel project. Keep `.env` files and secrets out of Git. Vite exposes `VITE_` variables to the browser.

## API

Employee endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Behavior |
|---|---|---|
| GET | `/` | API welcome page |
| GET | `/health` | Returns `{"status":"OK"}` when the API can connect to MongoDB |
| POST | `/api/v1/user/signup` | Creates an account using username, email, and password |
| POST | `/api/v1/user/login` | Accepts username or email plus password and returns a JWT |
| GET | `/api/v1/emp/employees` | Lists the signed-in user's employees |
| POST | `/api/v1/emp/employees` | Creates an employee from JSON |
| GET | `/api/v1/emp/employees/search` | Case-insensitive partial match on `department` and/or `position`. If both are supplied, both must match |
| GET | `/api/v1/emp/employees/:eid` | Returns the employee details |
| PUT | `/api/v1/emp/employees/:eid` | Updates allowed fields from JSON |
| DELETE | `/api/v1/emp/employees?eid=<id>` | Deletes the employee and returns `204` |
| PUT | `/api/v1/emp/employees/:eid/profile-picture` | Uploads a PNG or JPEG up to 2 MB using the multipart field `profilePicture` |
| GET | `/api/v1/emp/employees/:eid/profile-picture` | Returns the stored image with its content type |

Employee data includes `first_name`, `last_name`, `email`, `position`, `department`, numeric `salary`, and `date_of_joining` in `YYYY-MM-DD` format. An employee belonging to another user returns `404` when accessed by ID.

## Frontend and security

- Public routes are `/login` and `/signup`. Protected routes are `/employees`, `/employees/add`, `/employees/:id`, and `/employees/:id/edit`. Unknown paths show a Not Found page.
- `App` handles routing and session state. `Employees` handles listing, search and editing. `EmployeeDetails` and `ProfilePicture` display employee data and pictures. React Query caches API results.
- Signup validates input and hashes passwords with bcrypt. Login issues a JWT that expires after one hour. Axios attaches the token from `localStorage` to employee requests. A protected `401` or manual sign-out clears the token and cached employee data.
- The API verifies the JWT and scopes employee queries to the authenticated user, including search, edit, delete and image access. The browser can read tokens stored in `localStorage`, so injected JavaScript could access them.
- The backend applies Helmet, CORS, field validation, and a shared login/signup limit of 10 requests per 15 minutes. Picture uploads are checked against a 2 MB limit and PNG/JPEG signatures.
- Pictures are stored as binary data and a content type on employee documents in Atlas. They persist independently of the Vercel deployment filesystem.

## Logging and health check

Requests are logged with the UTC timestamp, method, URL, status, and duration. Request bodies, passwords, and authorization headers are excluded from request logs. Error logs contain server diagnostics. Local logs are in `backend/logs/`. On Vercel, logs go to the runtime console.

Check `GET /health` for `200` and `{"status":"OK"}`, or `503` if the database connection fails.

## Testing

Import [the Postman collection](assignment2.postman_collection.json) and set `testPassword` in a private Postman environment. Use a disposable local database. Run the API and two-user folder in order. It generates usernames and captures test employee IDs and tokens. In Picture uploads, select the local files manually. Run cleanup after testing. Check the rate limit last, on your local instance. Keep tokens and passwords out of exported collections.

### Frontend checks

1. Create User A and User B in separate browser profiles, then create one employee for each with the same department. Record both Details URLs.
2. As each account, verify that the list and department search show only that account's employee. Open the other employee's Details and Edit URLs and confirm that access fails. The other employee has no Delete action in the current user's list. Use the Postman cross-owner DELETE checks to verify the API rejects the request.
3. Sign out and open a protected URL. Verify the redirect to login. While signed in, replace the browser's saved token value with `invalid` and refresh a protected page. Verify the token is cleared and login opens.
4. Check invalid login, duplicate signup, and form validation feedback. On a local server, repeat a valid-format failed login until the UI displays the `429` message. Stop the local API to verify the network failure message.
5. Upload a valid PNG or JPEG and verify it appears in the table and details. Then select a small non-image file and an image over 2 MB. Verify the page displays a useful message in each case.

## Screenshots

[View all screenshots](docs/screenshots/)

![Postman department search](docs/screenshots/postmansearchdep.png)

## Known limitations

In the current deployment, an oversized picture may return a generic server error instead of a file-size message.

Picture upload runs on a separate endpoint after employee creation. The Add and Edit forms submit JSON and do not attach a picture to the same save request. The employee search UI accepts one field at a time. The API supports combining both fields.
