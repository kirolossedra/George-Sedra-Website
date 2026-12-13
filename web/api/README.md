# George Sedra API

Hono API prepared for Cloudflare Workers with Cloudflare D1 as the database. The frontend is intentionally not connected to this API yet.

## Implemented domains

### Public API

- `GET /api/health`
- `GET /api/v1/jobs`
- `GET /api/v1/jobs/:slug`
- `POST /api/v1/applications` — JSON body including the resume as base64
- `POST /api/v1/contact-requests`
- `POST /api/v1/project-inquiries`

### Admin API

All `/api/v1/admin/*` routes require `Authorization: Bearer <ADMIN_API_TOKEN>`.

- CRUD lifecycle for job postings (`DELETE` archives rather than hard-deletes)
- List applications, inspect one application with status history, and move it through human-review statuses with optional notes
- Download a resume reconstructed from its base64 value stored in D1
- List contact requests and project inquiries
- Update request/inquiry statuses

There is deliberately no applicant scoring, ranking, or automatic rejection. The backend stores and organizes applications for human review.

## Resume storage

Resume files are stored in D1 as base64 in a separate `application_resumes` table rather than in the main application row. Public application responses and admin application lists expose only resume metadata, never the base64 payload.

Accepted file types:

- PDF
- DOC
- DOCX

Maximum decoded resume size: **1 MB**.

The limit is intentionally below Cloudflare D1's per-row limit because base64 expands the original binary data and the encoded value must remain safely within a D1 row.

## Database

Schema: `api/migrations/0001_initial.sql`

The optional `api/seed/prototype_jobs.sql` mirrors the current frontend prototype roles but keeps them as `draft`. It is deliberately outside the migration directory so production migration commands cannot accidentally create fake openings.

## Cloudflare linking — deliberately deferred

No real Cloudflare account/database IDs or secrets are committed. `wrangler.jsonc` contains only a zero UUID placeholder for D1.

When ready to link:

1. Install dependencies.
2. Authenticate Wrangler with Cloudflare.
3. Create/bind the D1 database and replace the zero UUID placeholder in `wrangler.jsonc`.
4. Set `ADMIN_API_TOKEN` as a Worker secret.
5. Apply migrations.
6. Deploy the Worker.
7. Connect the React frontend to the deployed API in a separate step.

No bucket or object-storage resource is required by the current backend.

## Local commands after dependencies are installed

```bash
npm run api:typecheck
npm run api:migrate:local
npm run api:seed:local   # optional prototype data
npm run api:dev
```

Migration commands are intentionally not hardcoded against a production database until the Cloudflare binding exists.

## Admin panel

The `/admin` page uses a Netlify Function at `/.netlify/functions/admin-session`
for sign-in, session verification and sign-out. It authenticates against Supabase
Auth, issues an HttpOnly Secure SameSite cookie, and verifies the current user
against the administrator email allowlist on every protected request. The
initial allowlist matches the previously registered account; set the server-only
`ADMIN_EMAIL` variable to explicitly configure a different administrator.

A Supabase publishable key and project URL are used (server variables
`SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_URL`, existing Vite variables, or the
known project defaults). No service-role or secret key is needed by the panel.
Public signup and the temporary database-checker endpoints have been removed.
Disable new user signup in Supabase itself if it has not yet been disabled.

## Website content editor

The admin panel edits the Home hero and About page text and principles. The
`site-content` Netlify Function validates each write with the existing admin
session. Published content is stored as one JSON document in the private
Supabase Storage bucket `gs-website-content` (created on first save). Public
pages read only the whitelisted text fields through the read-only GET endpoint.
Bundled defaults display if the content service is unavailable.

The server-only `SUPABASE_SECRET_KEY` (or legacy `SUPABASE_SERVICE_ROLE_KEY`)
must be available to Netlify Functions for content storage. No migration or
new credentials are required if that key is already configured.

Contact inquiries and the remaining legacy D1 API have not been migrated.

## Homepage views

Apply `supabase/migrations/0001_homepage_views.sql` once using the Supabase SQL
Editor. The migration is idempotent and preserves existing counts. The
`homepage-views` Netlify Function uses the existing server-only Supabase secret
to atomically increment the count on homepage loads and to read the total.
The public homepage and admin dashboard both display the total; admin refreshes
do not count as views. No visitor identifiers are stored. Repeated visits and
refreshes count again; the metric is page loads, not unique human visitors.

## Homepage, real estate and engineering posts

Apply `supabase/migrations/0002_homepage_posts.sql` once to the Supabase
project, followed by `supabase/migrations/0003_real_estate_post_feed.sql` `supabase/migrations/0004_engineering_post_feed.sql`, and `supabase/migrations/0005_post_update_permissions.sql`. Existing posts remain in the homepage feed. The admin panel manages three independent feeds, selected by the validated `feed` query parameter (defaults to `home`). The `posts` Netlify Function uses the existing server-only Supabase
secret and administrator session. Anyone can read published text and photos
through the function; only the administrator may publish, edit, or remove them.
The table itself is not accessible to anonymous or authenticated client roles.

The website compresses uploaded images to JPEG (at most 900 KB per photo)
before publishing. Text and compressed photo are stored atomically in one row;
removing the post also removes its photo. Photos are delivered individually
rather than included in the paginated text response. This intentionally keeps
the small-business workflow simple; a high-volume photo gallery should use
Supabase Storage instead. No new environment variables are required.

Post edits use authenticated PATCH requests scoped to the original feed and post ID. Text can be edited without replacing the photo; photo replacements use the same JPEG compression. The original publication date and post ID are preserved.
