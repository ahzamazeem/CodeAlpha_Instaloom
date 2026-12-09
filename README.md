# InstaLoom

InstaLoom is a full-stack social media application for sharing moments, discovering people, and engaging with community posts. It includes a responsive React interface, a JWT-authenticated Express API, MongoDB persistence, Cloudinary image uploads, and a read-only administrator dashboard.

## Highlights

- User registration and JWT-based login
- Responsive feed, discover, profile, activity, and saved-post experiences
- Text and image posts with likes, comments, saves, and follows
- Profile editing with avatar uploads
- Admin dashboard with overview statistics, user rankings, post rankings, user directory, and profile pages
- Responsive authentication layout with a 70/30 desktop split
- Cloudinary-backed image storage with automatic image transformations
- Guest-friendly browsing with authentication required for community actions

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, React Router, Vite, Bootstrap, React Icons |
| Backend | Node.js, Express 5, Mongoose |
| Database | MongoDB |
| Authentication | JWT and bcryptjs |
| Media | Cloudinary and Multer |
| Validation / linting | Oxlint |

## Project structure

```text
.
├── backend/
│   ├── config/           MongoDB connection
│   ├── controllers/      Request and business logic
│   ├── middleware/       Auth and upload middleware
│   ├── models/           User and Post schemas
│   ├── routes/           Auth, user, post, and admin endpoints
│   ├── utils/            Admin seed and Cloudinary helpers
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── src/api/          Axios and API service functions
│   ├── src/components/   Reusable UI components
│   ├── src/context/      Auth and social state providers
│   ├── src/pages/        Application pages
│   ├── .env.example
│   └── package.json
└── snapshorts/            Product screenshots
```

## Requirements

- Node.js 20 or newer recommended
- npm
- MongoDB, local or hosted
- Cloudinary account for image uploads

## Local setup

### 1. Configure the backend

```bash
cd backend
npm install
cp .env.example .env
```

On PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Update `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/instaloom
JWT_SECRET=replace-with-a-long-random-secret
FRONTEND_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

ADMIN_NAME=InstaLoom Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=change-this-password
```

Seed the first administrator:

```bash
npm run seed:admin
```

Registration is intentionally unavailable until an administrator account exists.

### 2. Configure the frontend

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

PowerShell equivalent:

```powershell
Copy-Item .env.example .env
```

The frontend runs at `http://localhost:5173` and calls the API at `http://localhost:5000/api` by default.

### 3. Run the backend

In another terminal:

```bash
cd backend
npm run dev
```

The API runs at `http://localhost:5000`.

## Available scripts

### Backend

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the API server |
| `npm start` | Start the API server |
| `npm run seed:admin` | Create or update the administrator account from `.env` |

### Frontend

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run Oxlint against `src` |

## API overview

All API routes are prefixed with `/api`. Protected routes require:

```http
Authorization: Bearer <jwt-token>
```

### Public endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check API and database status |
| `POST` | `/api/auth/register` | Register a user |
| `POST` | `/api/auth/login` | Log in and receive a JWT |
| `GET` | `/api/posts` | List recent posts |
| `GET` | `/api/posts/:id` | Get one post |
| `GET` | `/api/users` | List users |
| `GET` | `/api/users/:id` | Get a public profile |

### Protected user endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/posts` | Create a text or image post |
| `PUT` | `/api/posts/:id/like` | Toggle a like |
| `POST` | `/api/posts/:id/comment` | Add a comment |
| `DELETE` | `/api/posts/:id` | Delete your own post |
| `PATCH` | `/api/users/me` | Update profile and avatar |
| `GET` | `/api/users/me/saved` | List saved posts |
| `PUT` | `/api/users/me/saved/:id` | Toggle a saved post |
| `GET` | `/api/users/me/activity` | View account activity |
| `PUT` | `/api/users/:id/follow` | Toggle following a user |

### Admin endpoints

Admin endpoints require a valid JWT belonging to a user with `role: "admin"`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/admin/stats` | Community totals and engagement stats |
| `GET` | `/api/admin/users` | Admin user directory data |
| `GET` | `/api/admin/posts` | Posts ranked by engagement |

Admins have read-only access and cannot publish community posts.

## Image uploads

Post and profile image uploads use Cloudinary. The backend applies size and transformation limits before storing the resulting secure URL. Text-only posts work without Cloudinary credentials; image uploads require all three Cloudinary variables in `backend/.env`.

## Screenshots

<details>
<summary>Open product screenshots</summary>

![Guest mode](<./snapshorts/guest mode.png>)
![Login](<./snapshorts/login user.png>)
![User profile](<./snapshorts/user profile.png>)
![Admin overview](<./snapshorts/admin overview.png>)
![Admin profile](<./snapshorts/admin profile.png>)
![Top users](<./snapshorts/top users.png>)
![Top posts](<./snapshorts/top posts.png>)
![All users](<./snapshorts/all users.png>)

</details>

## Troubleshooting

### Database is not connected

Confirm that MongoDB is running and that `MONGO_URI` is valid. Then check:

```text
http://localhost:5000/api/health
```

### Registration is blocked

Run `npm run seed:admin` from `backend` after setting `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.

### Image uploads fail

Confirm all Cloudinary variables are present and valid. Text posts do not need Cloudinary.

### Frontend cannot reach the API

Confirm that the backend is running and that `frontend/.env` contains the correct `VITE_API_URL`.

## Security notes

- Never commit `.env` files or production secrets.
- Use a long, random `JWT_SECRET` in deployed environments.
- Use separate Cloudinary and database credentials for development and production.
- Keep `FRONTEND_URL` restricted to trusted origins in production.

## License

This project is currently private and does not define a public license.
