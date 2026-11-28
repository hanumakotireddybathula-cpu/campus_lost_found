# Foundry — Campus Lost & Found Portal

**Sai University · School of Computing and Data Science**  
**Web Technology and Internet Programming · Individual Project · AY 2026–2027**  
**Submission deadline: 30 November 2026**

A responsive, database-driven full-stack application for reporting lost/found belongings, searching campus listings, submitting claims, and managing recovery workflows.

## 1. Technology

- Frontend: semantic HTML5, CSS3, JavaScript ES modules and Fetch API
- Backend: Node.js 20+ and Express.js
- Database: MongoDB with Mongoose
- Authentication: bcrypt password hashing and JWT bearer tokens
- Security: Helmet, CORS, login/API rate limiting, input checks, role and ownership authorization
- API evidence: Postman collection in `postman/`
- Deployment: Render-ready `render.yaml`

## 2. Features

- Home page with recent lost/found reports and responsive item cards
- Registration, login, logout, and protected routes
- Lost/found reports with category, description, campus location, date, and optional image
- Search by keyword; filter by category, location, and listing type; sort newest/oldest/name; pagination
- Claim submission and owner/admin approval or rejection; item becomes Claimed after approval
- User dashboard for personal reports and claims
- Admin-only statistics and moderation view
- Extra features: date/name sorting and duplicate-item similarity alert data returned when a report is created
- Seed script creates 12 sample item records (assignment minimum: 10)

## 3. Run locally

Prerequisites: Node.js 20+, npm, and a MongoDB instance (local MongoDB or MongoDB Atlas).

```bash
npm install
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

Edit `.env` and set a real MongoDB connection string and a long random `JWT_SECRET` (32+ characters). Change the admin password. Then run:

```bash
npm run seed
npm start
```

Open `http://localhost:3000`. Health check: `http://localhost:3000/health`.

### Seeded accounts

- Demo student: `student.demo@saiuniversity.edu.in` / `DemoStudent123!`
- Admin: email and password configured by `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`

**Important:** these are development-only credentials. Change them before any public deployment; do not publish `.env` or real passwords to GitHub.

## 4. API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register account |
| POST | `/api/auth/login` | Public | Login and issue JWT |
| GET | `/api/auth/me` | User | Current account |
| POST | `/api/auth/logout` | User | Logout acknowledgement; client removes token |
| GET | `/api/items` | Public | Search/filter/sort/paginate listings |
| POST | `/api/items` | User | Create lost/found report (JSON or multipart form) |
| GET | `/api/items/mine` | User | Current user's reports |
| GET | `/api/items/:id` | Public | Item details |
| PUT | `/api/items/:id` | Owner/Admin | Update listing |
| DELETE | `/api/items/:id` | Owner/Admin | Delete listing and its claims |
| POST | `/api/claims` | User | Submit a claim |
| GET | `/api/claims` | User | Claims involving current user; Admin sees all |
| PUT | `/api/claims/:id` | Owner/Admin | Approve or reject a pending claim |
| GET | `/api/admin/stats` | Admin | Dashboard statistics |
| GET | `/api/admin/items` | Admin | All listings |
| GET | `/api/admin/claims` | Admin | All claims |

Protected requests require `Authorization: Bearer <JWT>`. Item creation accepts JSON or `multipart/form-data`; image files are limited to JPG/PNG/WebP and 3 MB. In production, replace local upload storage with persistent object storage if the host filesystem is ephemeral.

## 5. Postman testing

Import `postman/Campus-Lost-Found-Portal.postman_collection.json` into Postman. Set collection variables for `baseUrl`, student account and admin account. Run the requests in order. The collection includes health, registration, login success/failure, validation failure, public retrieval, unauthorized create, valid create, claim workflow and admin statistics. The claim test is a workflow check: the same account cannot claim its own item, so use a second user account for a successful claim and then log in as the owner to approve/reject.

Save actual Postman screenshots and/or export the run results after testing your configured database. The included collection is test material, not fabricated execution evidence.

## 6. Tests and quality checks

```bash
npm test
npm run check
```

The included Node test suite checks core validation assumptions. Run the Postman collection against a live MongoDB-backed server for integration evidence. Manually test mobile layout, keyboard focus, image upload, user ownership, claim approval and admin access before submission.

## 7. Deployment (Render + MongoDB Atlas)

1. Create a MongoDB Atlas cluster and database user. Allow the deployment service to connect (prefer network access restrictions where supported).
2. Push this project to your own GitHub repository.
3. Create a Render Web Service from that repository. The included `render.yaml` describes the Node service.
4. Set `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `CLIENT_ORIGIN` in Render Environment. Use a unique long JWT secret and strong admin password.
5. Deploy. Run `npm run seed` once against the production database (Render shell or a one-off job) to create the admin and sample data.
6. Confirm `/health`, register/login, create an item, upload an image, submit/review a claim, and test admin authorization on the live URL.
7. Put the actual deployed URL in the report and Google Classroom. No deployment URL is pre-filled because deployment requires your own hosting/database accounts.

## 8. GitHub submission

```bash
git init
git add .
git commit -m "Build Campus Lost and Found Portal"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/campus-lost-found-portal.git
git push -u origin main
```

Replace the URL with your own repository. Never commit `.env`, database credentials, JWT secrets or personal data.

## 9. Project report and academic integrity

A report draft is provided in `docs/`. The uploaded assignment PDF does not contain the university's separate prescribed report template; the system-design reference itself notes that the exact template must be obtained from the instructor/university. Transfer this report content into the official Sai University format before final submission. Fill in your name, register number, faculty guide, actual screenshots, actual Postman run evidence, GitHub URL and deployed URL. Disclose AI assistance according to the university's policy and ensure you can explain and modify every part of the code in the individual viva.

## 10. Known deployment consideration

The optional item photo upload currently stores files in `public/uploads`. Some cloud platforms use ephemeral filesystems. For reliable production image persistence, configure a persistent disk or object storage (e.g. S3/Cloudinary) and update the upload middleware. The core portal works without photos.
