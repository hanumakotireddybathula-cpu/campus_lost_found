# Viva Preparation — Campus Lost & Found Portal

Use these prompts to practise explaining your own implementation. Do not memorise without understanding.

1. **What problem does the portal solve?** It provides one campus-wide place to report lost/found items and coordinate recovery claims.
2. **Why use a full-stack architecture?** The browser handles presentation and interaction; Express exposes APIs and enforces business rules; MongoDB persists users, items and claims.
3. **What is REST?** Resource-oriented HTTP endpoints using methods such as GET, POST, PUT and DELETE with JSON request/response data.
4. **How does registration work?** Validate required fields and email, hash the password with bcryptjs, store the user, and return a signed JWT.
5. **Why hash passwords?** A database leak should not expose users' original passwords. The application stores a bcrypt hash, not plaintext.
6. **What is JWT?** A signed token containing identity/role claims. The client sends it in the Authorization Bearer header; middleware verifies it before protected operations.
7. **Authentication vs authorization?** Authentication verifies who the user is. Authorization decides whether that user may perform an action.
8. **How is ownership enforced?** Item update/delete checks that the current user owns the item, unless the current user is an administrator. Claim review checks the claim's owner or admin role.
9. **Explain the three collections.** User stores account identity and password hash; Item stores the report and owner reference; Claim stores the item, claimant, owner, message and workflow status.
10. **What happens when a claim is approved?** The claim becomes Approved, the item becomes Claimed and other pending claims for that item are rejected.
11. **How does search work?** GET `/api/items` builds filters from keyword/category/location/type, applies sorting and pagination, and returns result metadata.
12. **What is the extra feature?** Date/name sorting and duplicate-listing similarity alerts, which return possible open matches in the same category when a report is created.
13. **What does HTTP 401 mean?** Missing, invalid or expired authentication. HTTP 403 means the caller is authenticated but lacks permission.
14. **Why use environment variables?** Database URIs and signing secrets should not be hard-coded or committed to Git.
15. **What must be changed for production image storage?** Local uploads can disappear on ephemeral hosts; use persistent storage or cloud object storage and save the resulting URL in MongoDB.

Be ready to open the actual code and make a small change during the individual viva.
