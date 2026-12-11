# JPAWORX CMS v2.1.4

An editable Next.js App Router portfolio and mini content management system. Keep the dark industrial catalog or customize the theme, logo, favicon, menus, pages and homepage. Six fictional catalog entries are provided only on a fresh database; replace or delete them. Existing v1.0 catalog data is imported instead of seeding examples.

## v2.1.4 — Custom port and PM2 deployment

The startup launcher now reads `PORT` and `BIND_HOST` before starting Next.js. This works with `npm run dev`, `npm start`, the Windows startup script and `ecosystem.config.cjs`. The default port is 3000; the default bind address is now `127.0.0.1` (local access only). Use `BIND_HOST=0.0.0.0` if direct access over your network is intentional. The PM2 configuration starts one production process, disables file watching and automatically restarts after unexpected exits. No database or dependency changes are needed.

**Upgrade from v2.1.3:** Stop the server, back up `data/` and `.env.local`, and extract the patch over the project. Keep your current credentials and data. Add or update `PORT` and `BIND_HOST` in your existing `.env.local`; update `APP_ORIGIN` to match the browser-facing address. The setup script does not overwrite existing environment files. See the deployment section below.

## v2.1.3 — Other listing type

Adds `Other` alongside Website, App and Service, for game mods, experimental projects, assets and any listing that does not fit the existing types. Choose it in Admin > Catalog > Create listing (or edit an existing listing). It supports the same categories, images, links, visibility, search and sorting as all other listings.

The public catalog now has an Other filter and supports `/catalog?type=Other`. Custom pages can select Other in their catalog showcase blocks. Navigation can use the new **Other listings** destination. Existing navigation is not changed automatically. Other listing details use an Explore project button and More projects heading, with the normal card badges and a grid icon.

No database schema or dependency changes are required. Existing listings and settings remain intact; the database stays at schema version 3. To apply the v2.1.3 patch to v2.1.2, stop the server, back up your project, extract the patch ZIP over the existing project (preserve folder paths), and restart `npm run dev`. Or use the full release in a fresh folder and copy over the existing data and `.env.local`. Do not delete your database or repeat owner registration. The full release includes regression tests; run `npm test`.

## v2.1.2 — JPAWORX branding

JPAWORX replaces the default Forge Studio brand. The white JPA / amber WORX wordmark, page metadata, theme preset label, bundled demo artwork and package name are updated. The previous theme, default icon, custom logos and favicons are retained. The v2.1.1 SQLite serialization fix is included unchanged.

**Upgrade:** Stop the server, back up your entire data directory and `.env.local`, extract this release to a new project folder, copy your existing `data/` and `.env.local` (or keep your configured `DATA_DIR`), install dependencies and run `npm run dev`. On first database access, a transaction changes only the old default `FORGE` + `STUDIO` branding and matching default site title if present. A settings marker ensures this happens only once. Existing custom brand values, descriptions, page/post content, custom SEO titles, accounts, sessions, navigation, uploads and theme settings remain intact. Database schema remains at version 3, and the internal session cookie name stays unchanged to preserve active sessions. No registration is necessary for existing administrators.

For a quick rename in an older installation, go to **Admin → Site settings**, set Brand name to `JPA` and Brand accent text to `WORX`, then save. In **Appearance**, set the site title to `JPAWORX` if desired. Custom page/post titles or images that include old branding can be edited manually. The full v2.1.2 release also formats the joined brand correctly in generated metadata and the footer.

## v2.1.1 maintenance fix (historical)

Fixes the React Server Component serialization error on `/admin` after owner registration or login. SQLite query results have null prototypes; the session lookup now returns a plain object containing only the administrator ID, username and email. Password hashes and session secrets stay on the server. No database schema change, credential reset, re-registration or dependency upgrade is needed.

For the historical v2.1.1 hotfix, replacing `lib/store.mjs` was sufficient. For the v2.1.2 branding upgrade, use the complete release instead. Keep your original `data/` and `.env.local` untouched. If you still see stale output, delete only `.next/` and restart `npm run dev`. Alternatively, use the full release in a separate folder and copy over your existing `data/` and `.env.local` after backing them up. Do not repeat owner registration if you already created your account.

Regression tests reproduce the old null-prototype bug and verify the repaired administrator record and complete dashboard/public payloads. Run `npm test` to execute the native Node tests. Browser integration and the full Next.js build have not been verified in the build environment because npm registry access is unavailable.

## 1. Run locally

Install Node.js 22.13+ (Node 24 LTS recommended) and npm. The CMS uses Node's built-in `node:sqlite` driver; you do not need to install a standalone SQLite server, Python, a C++ compiler or a native npm SQLite addon. On Node 22, an experimental-feature warning may appear; it is not a failure.

Extract the ZIP, open the project folder in VS Code, and run:

```bash
npm install
npm run setup
npm run dev
```

Windows users can double-click `START_WINDOWS.bat` instead. Setup creates `.env.local`, prints a private one-time admin setup key, and leaves any existing credentials unchanged. Visit:

| Route | Purpose |
| --- | --- |
| http://localhost:3000 | Public homepage (default catalog or selected custom page) |
| http://localhost:3000/catalog | Permanent catalog route |
| http://localhost:3000/admin | Private CMS dashboard |
| http://localhost:3000/admin/login | Sign-in page |
| http://localhost:3000/admin/register | First-time owner registration (closed after setup) |
| http://localhost:3000/posts | Public posts archive |
| `/posts/your-slug` | Published article |
| `/pages/your-slug` | Published custom page |
| `/work/your-slug` | Published listing detail |

Use the exact `APP_ORIGIN` configured in `.env.local` (default `http://localhost:3000`). For a custom port, set `PORT=4000` and `APP_ORIGIN=http://localhost:4000` (or your actual browser-facing origin), then restart. The default bind address is `127.0.0.1`; set `BIND_HOST=0.0.0.0` for intentional direct network access. In a reverse-proxy deployment, `APP_ORIGIN` is the public HTTPS domain, not the private listening address. Keep the generated setup key and session secret private; don't commit `.env.local`.

### Register the first administrator

Open `/admin`. If no owner exists, the CMS redirects to `/admin/register`. Enter your chosen username, email, password (12–128 characters), password confirmation and setup key. Submit to create the single administrator and sign in automatically. The password is stored in SQLite as a salted scrypt hash; the registration endpoint closes once the account exists. Subsequent sign-ins use your username or email and password. This is not public account signup. There is no password reset email or multi-admin invitation feature in this release. Back up your database and keep your account credentials secure.

The generated setup key is printed on first setup and remains in `.env.local` as `ADMIN_SETUP_TOKEN`. Do not share it. Registration is protected by the setup key even before the first administrator is created.

## 2. Upgrade from v2.0 or v1.0 without losing content

1. Stop the old server. Back up the old project's `.env.local` and complete `data/` directory.
2. Extract this release to a **new folder**. Copy the old `.env.local` and entire `data/` directory into it. If you used a custom `DATA_DIR`, keep that setting and point to the existing persistent directory (back it up first).
3. Run `npm install`, `npm run setup`, and `npm run dev`. On first database access, the CMS upgrades the v2.0 SQLite schema in a transaction, adding posts, admins, sessions and recent-posts settings. If migrating directly from v1.0, the CMS detects `catalog.json` and imports it first. Existing entries, pages, settings, navigation, IDs, media URLs and publication state are preserved. Existing media files remain in `data/media/`. Your old `ADMIN_PASSWORD` becomes the first-time registration setup key if `ADMIN_SETUP_TOKEN` is absent.
4. Open `/admin`, complete the first-time account registration using the previous admin password as the setup key (or `ADMIN_SETUP_TOKEN`, if set). Choose a new account password. Previous password-only login sessions are no longer valid. Verify your existing entries, pages and theme. The legacy JSON is not deleted or rewritten. Subsequent saves use SQLite only; v1 and v2 databases no longer synchronize. Do not run both versions against the same data folder.

If migration fails, the import transaction is rolled back, and the original JSON is left untouched. Keep your backup and fix the source data before trying again. Never overwrite an existing v2 database to force a migration.

## 3. CMS walkthrough

### Tab switching and unsaved changes

The dashboard now compares the actual editor values with the initial or last-saved snapshot. Switching tabs, browsing lists, and leaving unchanged or successfully saved forms no longer prompts for confirmation. A warning remains when a real unsaved edit would be discarded; browser refresh/close also warns for dirty forms. Tab switching is blocked during active form saves and image uploads. There is no autosave: save changes explicitly before leaving.

### Pages

- Click **Pages → New page**. Enter a title, editable slug, description, and optional SEO title/description. Decide whether to display the automatic page title.
- Add and reorder any of seven section types: hero (optional image), text, single image, image gallery, catalog showcase (type, featured filter and card count), call to action, divider. Each supports relevant editable text, images, alignment and buttons. Gallery images support captions/alt text. Text is rendered as safe plain text with line breaks, not executable HTML. Use the up/down buttons to reorder; this is a block-form editor, not a drag-and-drop canvas.
- Select **Live preview** to see unsaved block content with the current theme. It is an in-dashboard visual preview; links are inert. Save as a draft, then use the eye icon for a full protected preview at `/admin/preview/<id>`. Publish when ready; drafts return 404 to visitors. Pages can be edited, unpublished and deleted.
- To use a landing page as the homepage, publish it and select it in **Appearance → Homepage**. If that page is unpublished/deleted, the homepage safely falls back to the default catalog. `/catalog` remains available. Page URLs use `/pages/<slug>` to avoid conflicts with system routes.

### Posts and homepage journal

- Click **Posts → New post**. Enter a title, editable slug, category, excerpt, cover image and alt text, article text, optional SEO title and description. The editor includes a live preview and a private full-page preview for saved drafts. Article text is plain text with paragraph formatting, not a rich HTML or Markdown editor.
- Save privately as a draft or publish. You can edit, unpublish and delete posts from the Posts list, and filter by visibility or search titles/categories/excerpts. A published post must contain article text. The publication timestamp is set on publish, preserved during edits, and reset when republished after returning to draft.
- Public archive: `/posts`; individual articles: `/posts/<slug>`. Drafts are excluded from both public routes, metadata and homepage cards. Uploaded media remains public by URL, as before.
- The homepage automatically shows a recent-posts section below its content, whether you use the default catalog or a custom published page. It starts with the latest three published posts and a **View all posts** link. In **Appearance → Homepage & layout controls**, change the title, count (1–12), or visibility. An empty state appears before the first published post.
- In **Navigation**, select **Posts archive** to add a menu link. Existing navigation is deliberately preserved rather than rewritten by migration.

### Navigation

- Add links to the home, catalog, filtered catalog, catalog about section, posts archive, a CMS page, or a custom HTTP(S)/internal URL.
- Change the label, placement (header/footer/both), visibility, new-tab behavior, and order. Save the menu as a whole. The public header uses a horizontally scrollable menu on narrow screens. Links referencing pages follow slug changes and disappear while the page is a draft; deleting a page removes its page-linked menu entries. Manually typed URL links are not automatically rewritten.
- Navigation is flat, not nested dropdown menus. Social and contact links continue to be managed in Site settings.

### Appearance

- Upload separate site logo/icon and browser favicon. PNG, JPEG, WebP, GIF and ICO (up to 5 MB) are supported. Transparent square PNG or ICO is recommended for favicons. The logo is fitted within the brand mark. Clear an image to use the built-in fallback. External HTTP(S) image URLs are also supported; use HTTPS in production.
- Choose JPAWORX dark, Midnight blue or Studio light, or customize background, panel, text, secondary text and accent colors. Adjust card corners, desktop column count (2–4), page width and heading font style. The preview reflects color and layout changes; save to publish. The admin interface retains its dark workspace theme.
- Set site-wide title, SEO description, homepage and optional Admin/Contact shortcuts. The Admin shortcut only renders with a verified administrator session, even if enabled in Appearance. Custom navigation links to `/admin` routes are also hidden from unauthenticated visitors. Visitors cannot see the shortcut or access protected routes; go directly to `/admin` to sign in.
- Change text branding, default catalog hero, about text, footer message, email and social links in **Site settings**. These remain independent of custom pages.

### Catalog and media

- All v1 listing management remains: create, edit, publish/unpublish and delete websites/apps/services; title, slug, category, summary, description, tags, status, price label, links, featured status, display order, cover and up to 12 gallery images.
- **Media library** supports batch uploads, thumbnail browsing and copying local `/media/<uuid>.<ext>` URLs into any image field. Image fields can also upload directly. Assets are stored in the persistent media directory, not as database BLOBs. Deleting a page/listing or clearing its image does not delete the shared file. All uploaded assets are public by URL, including images associated with drafts, so never upload confidential data. File signatures are checked but files are not fully decoded or malware scanned.

## 4. SQLite storage

Default path: `data/cms.sqlite` (created automatically). Set `DATA_DIR` to customize the directory. SQLite stores settings, entries, pages with typed content blocks, navigation, posts, administrator accounts and sessions in separate tables, with unique slug constraints, publication indexes, JSON-valid payloads, prepared statements, transaction-protected multi-table updates, WAL journaling, a busy timeout and schema version 3. Dynamic server pages read the database on each request. Uploaded assets remain under `data/media/`. No database credentials or external database service required.

To back up, stop the server cleanly, then copy the **entire** `DATA_DIR` (including SQLite WAL/SHM files if present and media). Save `.env.local` securely and separately. Restore only while the server is stopped. Do not copy the SQLite main file by itself while the app is running. You can inspect a stopped database with a local SQLite browser; direct edits are unsupported because they can break validation and consistency.

## 5. Deployment

### Custom port configuration

Edit `.env.local` in the project root. Keep your existing `ADMIN_SETUP_TOKEN` (or legacy `ADMIN_PASSWORD`), `SESSION_SECRET`, and any `DATA_DIR` settings. For example, for local use:

```dotenv
PORT=4000
BIND_HOST=127.0.0.1
APP_ORIGIN=http://localhost:4000
COOKIE_SECURE=false
```

The launcher reads the literal startup options in the same priority order as Next.js: shell/process environment first, followed by `.env.production.local` (or `.env.development.local`), `.env.local`, `.env.production` (or `.env.development`), then `.env`. Port values must be integers from 1 to 65535. Use literal values, not variable interpolation, for `PORT` and `BIND_HOST`. Shell-level overrides can take precedence over the file. Next.js loads other application variables normally. The launcher uses the local Next.js binary and forwards shutdown signals; it does not change the database or regenerate credentials. Start the app using `npm run dev` or `npm start`, not directly with `npx next dev` or `npx next start`, if you want this custom env-file port handling.

### Ubuntu with PM2

Use Node.js 22.13+ (Node 24 LTS recommended), npm and a current PM2 release, installed for your deployment user. Run these commands in the project folder:

```bash
npm install
npm run setup
```

Edit `.env.local` before building. For a production HTTPS reverse proxy on the same host, use the following settings (replace the example domain and port with yours):

```dotenv
PORT=4000
BIND_HOST=127.0.0.1
APP_ORIGIN=https://your-domain.com
COOKIE_SECURE=true
```

Install PM2 globally if it is not already installed (using your Node installation's supported method), then build and launch:

```bash
npm install -g pm2
npm run build
pm2 start ecosystem.config.cjs
pm2 status
pm2 logs jpaworx-cms
```

Press Ctrl+C to leave the live log view without stopping the app. Verify the local upstream with `curl -I http://127.0.0.1:4000/`. Configure your reverse proxy to forward the public domain to `http://127.0.0.1:4000`, preserving the public host and forwarded protocol, and terminate HTTPS at the proxy. Configure your public DNS separately. The app's exact public origin matters for the admin's same-origin checks. If deliberately using a public server IP and plain HTTP temporarily, use `BIND_HOST=0.0.0.0`, the exact `http://<server-ip>:4000` as `APP_ORIGIN`, and `COOKIE_SECURE=false`; restrict access and migrate to HTTPS before entering real administrator credentials over a public network.

The included CommonJS ecosystem file uses the project directory as `cwd`, the current Node interpreter, a single fork-mode instance, automatic restarts, a three-second restart delay, a ten-second shutdown window and timestamped logs. `watch` is disabled so database/media writes do not restart the application. PM2 uses its normal per-user log locations. Do not run multiple instances against this local CMS or store setup keys in the ecosystem file.

To start PM2 at boot, run as the same non-root deployment user:

```bash
pm2 startup
```

Execute the exact privileged command printed by PM2, then run:

```bash
pm2 save
```

To change the port later, edit `.env.local`, adjust the public origin and reverse-proxy upstream if appropriate, then `pm2 restart jpaworx-cms`. The launcher reads the file on every startup, so no rebuild is required solely for a port change. Avoid conflicting exported `PORT`/`BIND_HOST` values; if changing shell-level overrides, use `pm2 restart jpaworx-cms --update-env`. For source updates, stop the app, build again, and restart:

```bash
pm2 stop jpaworx-cms
npm run build
pm2 restart jpaworx-cms
pm2 save
```

### Production without PM2

```bash
npm run build
npm start
```

Deploy to a long-lived Node.js host or VPS with a writable persistent volume, preferably a single application instance. Set a strong private `ADMIN_SETUP_TOKEN` and `SESSION_SECRET`, exact HTTPS `APP_ORIGIN`, `COOKIE_SECURE=true`, and `DATA_DIR` on persistent storage. Keep dependencies patched; configure HTTPS, request size limits (e.g. 6 MB), rate limiting and regular backups. Default serverless/ephemeral hosting such as Vercel Functions is not supported with this local SQLite and filesystem design. A shared/replicated deployment would require additional architecture. The `data` directory must never be served directly by a web server. Only the validated `/media` endpoint serves uploaded images.

Single administrator authentication uses a salted scrypt password hash, cryptographically random session tokens (only keyed hashes stored in SQLite), HTTP-only SameSite=Strict cookies (8-hour lifetime), database session revocation on logout, same-origin mutation checks, server-side validation and basic per-process login/registration throttling. Registration is atomic and one-time. This is a portfolio CMS, not an enterprise multi-user system: it does not include multiple accounts/roles, rich HTML editing, arbitrary custom scripts/CSS, ecommerce, nested menus, automated media deletion, version history or revision rollback. Concurrent editing is last-save-wins. Use trusted media sources and HTTPS.

## 6. Verification and smoke test

```bash
npm test
npm run build
```

All 43 automated tests passed in the authoring environment, including seven deployment regression tests, four Other listing type tests, three serialization regression tests and four branding regression tests. The deployment tests exercise environment-file precedence, invalid input, PM2 configuration, setup preservation, and actual wrapper subprocess arguments using a mock Next.js CLI. They do not constitute a live PM2 or Next.js production deployment test. They cover existing CMS functions plus v2.0 migration, setup-key registration, duplicate-account rejection, password hashing, legacy setup, login/session expiry and revocation, post CRUD and draft visibility, publication timestamps, recent posts ordering, post settings, admin link visibility and form snapshot tracking. The new CommonJS launcher/configuration and modified setup script passed Node syntax validation. The npm registry could not be resolved here, so full dependency installation, Next.js production build, and browser integration testing of this release remain unverified.

After installing, perform this browser smoke test:

1. Open `/admin` with no registered account. Enter setup key, username, email and password. Confirm registration signs you in. Sign out, try `/admin/register` and confirm it redirects to login. Sign in again with your username or email.
2. In admin, switch among Pages, Posts, Navigation, Appearance, Site settings, Catalog and Media library without edits. No warning should appear. Open an existing editor and leave without changing anything; no warning. Edit a field, switch tabs, cancel the warning, and confirm the edit remains. Save, then switch tabs; no warning.
3. Create a draft post with a cover and text; confirm the private preview works and `/posts/<slug>` returns 404 in an incognito window. Publish the post, confirm it appears on `/posts` and the homepage. Unpublish it and confirm it disappears.
4. Set a custom published homepage and verify recent posts still appear. Change the section heading/count and toggle it off/on. Add a Posts archive menu link through Navigation.
5. Visit the public site when signed in: Admin shortcut should appear if enabled. Sign out and refresh public pages: Admin shortcut must disappear. Open `/admin` directly; login remains accessible. Verify drafts and admin APIs are protected.
6. Confirm existing pages, listings, theme and media survive upgrade. Run `npm run build` before deployment.

Source folders: `app/` routes and APIs; `components/` catalog, CMS and dashboard; `lib/` SQLite persistence, schema/validation, authentication and media; `public/` original sample cover assets; `tests/` native Node tests; `scripts/` startup and credential setup.
