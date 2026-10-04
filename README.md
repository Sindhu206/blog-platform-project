# BlogSpace – MERN Blogging Platform

## Features
- Register / login with JWT auth (bcrypt-hashed passwords)
- Create, edit, delete posts (author-only edit/delete)
- Comments on posts (login required; authors can delete their own)
- REST API + MongoDB (Mongoose), paginated post list

## Run
**Backend**
```
cd backend && npm install
cp .env.example .env     # set MONGO_URI and JWT_SECRET
npm run dev              # http://localhost:5000
```
**Frontend**
```
cd frontend && npm install && npm run dev   # http://localhost:5173 (proxies /api)
```

## REST API
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/register | - | Create account |
| POST | /api/auth/login | - | Get JWT |
| GET | /api/auth/me | yes | Current user |
| GET | /api/posts?page=1 | - | List posts |
| GET | /api/posts/:id | - | Post + comments |
| POST | /api/posts | yes | Create post |
| PUT | /api/posts/:id | owner | Edit post |
| DELETE | /api/posts/:id | owner | Delete post + its comments |
| POST | /api/posts/:id/comments | yes | Add comment |
| DELETE | /api/posts/:id/comments/:cid | owner | Delete comment |
