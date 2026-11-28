# CAMPUS LOST & FOUND PORTAL
## Web Technology and Internet Programming — Individual Project

**Sai University — School of Computing and Data Science**  
**B.Tech Computer Science | Academic Year 2026–2027**  
**Student Name:** [ENTER YOUR FULL NAME]  
**Register Number:** [ENTER REGISTER NUMBER]  
**Faculty Guide:** [ENTER FACULTY NAME]  
**Submission Date:** 30 November 2026

> REPORT TEMPLATE NOTE: The uploaded assignment brief requires the official Sai University report format, but the separate official report template was not among the supplied files. This report draft follows the report sections listed in the project reference (title page, abstract, requirements, system design, implementation, database, testing, deployment, results, conclusion, references and appendices). Transfer it into the official university template if your faculty has supplied a separate one.

## Declaration

I declare that this individual project, titled **Campus Lost & Found Portal**, has been developed and documented by me for the Web Technology and Internet Programming course. All external sources and AI assistance, if any, are acknowledged in the references and AI-use disclosure. I understand that I must be able to explain and demonstrate the submitted application.

**Student signature:** [SIGN]  **Date:** [DATE]

## Acknowledgement

[Write a short acknowledgement to the faculty guide, School of Computing and Data Science, and anyone who provided academic guidance.]

## Abstract

The Campus Lost & Found Portal is a responsive, database-driven web application designed to help students and staff report lost or found belongings and reconnect items with their owners. Users can create accounts, publish item reports, search and filter listings, submit claims, and monitor claim outcomes. Listing owners can review claims, while administrators can oversee listings, claims and basic platform statistics. The application uses HTML5, CSS3 and JavaScript ES modules on the client, Node.js and Express.js for REST APIs, MongoDB for persistent storage, and JSON Web Tokens (JWT) for authentication. Passwords are hashed before storage. The implementation also includes date/name sorting and duplicate-listing alerts as additional features.

**Keywords:** Lost and Found, REST API, Express.js, MongoDB, JWT, Web Application.

## 1. Introduction

### 1.1 Background

Students frequently misplace personal belongings in classrooms, libraries, laboratories, cafeterias and other campus locations. A central digital portal can make reports discoverable and provide a consistent process for submitting and reviewing recovery claims.

### 1.2 Problem Statement

The project brief identifies the need for a responsive, database-driven portal where campus users can report lost and found items, search listings, submit claims and track recovery requests. A static HTML page is insufficient; the application must be a functional full-stack system.

### 1.3 Objectives

- Provide a central location for lost and found item reports.
- Support account registration, login and protected user operations.
- Allow keyword search and category, location and type filters.
- Enable claims to be submitted and reviewed by listing owners.
- Provide personal user dashboards and an administrator dashboard.
- Demonstrate REST APIs, database CRUD, authentication, validation and Postman testing.

### 1.4 Scope

The system covers user accounts, item reports, listing search, claim workflow and administrator oversight. Item photos are optional. Email notifications, mobile applications and external identity integration are outside the current implementation scope.

## 2. Requirements Analysis

### 2.1 Functional Requirements

1. Home page displays recent reports and search controls.
2. Users can register, log in and log out.
3. Authenticated users can create lost/found reports with name, category, description, location, date and optional image.
4. Visitors can search by keyword and filter by category, location and listing type.
5. Users can submit claims; listing owners or administrators can approve or reject pending claims.
6. Users can view their listings and claims in a dashboard.
7. Administrators can view platform statistics and manage listings and claims.

### 2.2 Technical Requirements

The project uses semantic HTML5, responsive CSS, JavaScript ES6 modules, Fetch API and async/await, Node.js, Express middleware, REST endpoints, MongoDB CRUD operations, JWT authentication, role/ownership authorization, validation, error handling, Git/GitHub and Postman.

### 2.3 Additional Feature

The project implements date/name sorting and a duplicate-item similarity check. When a new report resembles an existing open report in the same category, the API returns a short list of possible matches so the client can alert the reporter to check existing listings.

## 3. System Design

### 3.1 Architecture

The application follows a client-server architecture. The browser renders the HTML/CSS/JavaScript interface and sends REST requests to the Express API. The API validates requests, checks JWT identity and role/ownership permissions, then reads or writes MongoDB documents. Optional images are stored in the application's uploads directory for local development.

[INSERT/RENDER THE ARCHITECTURE DIAGRAM FROM docs/architecture.mmd]

### 3.2 Main Modules

- **Authentication:** registration, password hashing, login, JWT generation and protected-route middleware.
- **Items:** listing creation, retrieval, filtering, sorting, pagination, update and deletion.
- **Claims:** claim submission, duplicate prevention, owner/admin review and item status transition.
- **Dashboard:** personal listings, submitted/received claims and administration overview.
- **Database:** User, Item and Claim collections with references and indexes.

### 3.3 Data Flow — Claim Workflow

1. A signed-in user opens an available listing.
2. The user submits a claim message.
3. The API validates the item, claimant and claim state.
4. A Pending claim is stored with item, claimant and owner references.
5. The owner or administrator reviews the claim.
6. Approval changes the claim to Approved, changes the item to Claimed and rejects other pending claims for the same item. Rejection changes the claim to Rejected.

## 4. Database Design

### 4.1 User Collection

Fields: `_id`, `name`, `email` (unique), `passwordHash`, `role` (`user` or `admin`), `createdAt`, `updatedAt`.

### 4.2 Item Collection

Fields: `_id`, `ownerId`, `name`, `category`, `description`, `location`, `dateReported`, `type` (`lost` or `found`), `status` (`Open`, `Claimed`, `Closed`), `imageURL`, timestamps. A compound index supports category/location/type/date filtering; a text index supports item-name/description search.

### 4.3 Claim Collection

Fields: `_id`, `itemId`, `claimantId`, `ownerId`, `message`, `status` (`Pending`, `Approved`, `Rejected`), timestamps. A unique compound index on item and claimant prevents duplicate claims by the same user for one item.

### 4.4 Sample Data

The seed script creates twelve sample listings across lost/found types and several campus locations, exceeding the assignment minimum of ten. These are demonstration records and should be identified as sample data in the report.

## 5. Implementation

### 5.1 Frontend

The frontend uses semantic page regions, labelled forms, responsive CSS grid/flex layouts, and JavaScript modules. The visual system uses Midnight Plum, Warm Ivory, Electric Lime and Muted Coral. Fetch requests communicate with the REST API; state needed for the demo session is stored in browser local storage.

### 5.2 Backend

Express routes are separated into authentication, items, claims and admin modules. Middleware handles JSON parsing, CORS, Helmet security headers, request logging, compression, rate limiting, authentication and authorization. A central error handler returns structured JSON errors.

### 5.3 Authentication and Security

Passwords are hashed with bcryptjs. The server signs JWTs using a secret supplied through environment configuration. Protected endpoints require a Bearer token. Admin endpoints require the admin role. Listing modifications check ownership unless the caller is an administrator. Login and API requests are rate-limited. Secrets are excluded from Git by `.gitignore`.

### 5.4 Additional Feature — Duplicate Listing Alert

When a report is created, the API searches for open reports owned by another user with the same category and a matching item name. The response includes `duplicateMatches`; the frontend alerts the reporter to check the board. This is a lightweight similarity aid, not an automated identity or ownership decision.

## 6. API Design

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Authenticate and issue JWT |
| GET | `/api/items` | Search/filter/sort/paginate items |
| POST | `/api/items` | Create item report |
| GET | `/api/items/:id` | Retrieve item details |
| PUT/DELETE | `/api/items/:id` | Update/delete own item or admin action |
| POST | `/api/claims` | Submit claim |
| GET | `/api/claims` | List claims involving current user |
| PUT | `/api/claims/:id` | Approve/reject claim |
| GET | `/api/admin/stats` | Retrieve admin statistics |

## 7. Testing

### 7.1 Test Plan

The Postman collection contains requests for health check, valid registration, successful login, invalid login, registration validation, public item retrieval, unauthorized item creation, invalid item creation, valid item creation, claim submission and admin statistics. Expected outcomes include HTTP 200 for successful retrieval/login, 201 for successful creation, 400 for invalid input, 401 for missing/invalid authentication and 403 for forbidden role/ownership operations.

### 7.2 Actual Test Evidence — MUST COMPLETE BEFORE SUBMISSION

[INSERT screenshots from your own Postman run showing request, response status, response body and test results.]

| Test | Expected result | Actual result |
|---|---|---|
| Health check | 200 OK | [FILL AFTER RUN] |
| Register valid user | 201 Created | [FILL AFTER RUN] |
| Login valid user | 200 OK + JWT | [FILL AFTER RUN] |
| Login invalid password | 401 Unauthorized | [FILL AFTER RUN] |
| Register invalid data | 400 Bad Request | [FILL AFTER RUN] |
| Get public items | 200 OK | [FILL AFTER RUN] |
| Create item without token | 401 Unauthorized | [FILL AFTER RUN] |
| Create item with missing fields | 400 Bad Request | [FILL AFTER RUN] |
| Create item with valid token | 201 Created | [FILL AFTER RUN] |
| Claim and owner review | 201 then 200 | [FILL AFTER RUN] |
| Admin statistics | 200 OK for admin; 403 for user | [FILL AFTER RUN] |

### 7.3 Manual UI Testing

[RECORD your actual desktop and mobile browser checks, form validation, keyboard navigation, image upload, owner authorization, claim approval/rejection and admin access.]

## 8. Deployment

The repository includes a Render service blueprint. The production deployment requires a MongoDB Atlas database, environment variables, a GitHub repository and a Render service. Set `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `CLIENT_ORIGIN` in the hosting dashboard. Run the seed script once against the deployment database.

**GitHub repository:** [INSERT YOUR REPOSITORY URL]  
**Deployed application:** [INSERT YOUR LIVE APPLICATION URL]  
**Health endpoint:** [INSERT LIVE URL + /health]

Do not state that the application is deployed until you have completed and verified these steps. The included image-upload implementation stores files locally; use persistent storage or cloud object storage for production image durability on ephemeral hosts.

## 9. Results and Discussion

[After running the application, insert screenshots of the home page, search results, login/register, report form, item detail/claim, user dashboard and admin dashboard. Describe the results you personally observed.]

The implementation provides the required full-stack workflow and persistent MongoDB data model. Limitations include local filesystem image storage and the need to perform a real cloud deployment and capture actual test evidence before final submission.

## 10. Conclusion and Future Enhancements

The Campus Lost & Found Portal demonstrates a full-stack web application with REST APIs, persistent data, authentication, authorization, search, claims and administration. Future enhancements may include cloud image storage, email notifications, more advanced duplicate detection, audit logs and accessibility testing.

## 11. References

1. Sai University, *Web Technology and Internet Programming — Individual Project: Campus Lost and Found Portal*, Academic Year 2026–2027, supplied assignment brief.
2. *Campus Lost & Found Portal — System Design and Implementation*, supplied project reference.
3. MDN Web Docs, HTML, CSS and JavaScript documentation: https://developer.mozilla.org/ (accessed [DATE]).
4. Node.js documentation: https://nodejs.org/docs/ (accessed [DATE]).
5. Express.js documentation: https://expressjs.com/ (accessed [DATE]).
6. MongoDB documentation: https://www.mongodb.com/docs/ (accessed [DATE]).
7. Mongoose documentation: https://mongoosejs.com/docs/ (accessed [DATE]).
8. Postman Learning Center: https://learning.postman.com/ (accessed [DATE]).

## 12. AI Use Disclosure

[Complete honestly according to university policy. Example wording only: “AI assistance was used for initial planning, code scaffolding and documentation support. I reviewed, tested, modified and studied the submitted implementation and take responsibility for understanding and demonstrating it.” Do not use this example if it does not accurately describe your process.]

## Appendices

- Appendix A: Postman collection export (`postman/Campus-Lost-Found-Portal.postman_collection.json`).
- Appendix B: Actual Postman execution screenshots [INSERT].
- Appendix C: Application screenshots [INSERT].
- Appendix D: GitHub repository and deployment evidence [INSERT].
