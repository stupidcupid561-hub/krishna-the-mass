## VisionForge MVP — Build Plan

An AI-powered civic complaint platform. Citizens upload a photo + short description; AI (Gemini via Lovable AI) auto-classifies category, department, and priority. Admins triage and update status.

### Design direction
Dark smart-city aesthetic. Deep navy/near-black background, cyan + electric-violet neon accents, subtle grid/glow, glassy cards, mono/sans typography pair (Space Grotesk headings + Inter body). All colors as HSL semantic tokens in `src/styles.css` — gradient-primary, glow-cyan, glow-violet, shadow-elegant.

### Stack
- TanStack Start (already scaffolded)
- Lovable Cloud (Postgres + Auth + Storage) — enabled first
- Lovable AI Gateway with `google/gemini-2.5-flash` for image+text classification (JSON structured output)

### Data model (SQL migration)
- `profiles` — id (fk auth.users), name, phone, created_at. Auto-populated by trigger on signup.
- `user_roles` — id, user_id, role enum('citizen','admin'). `has_role(uuid, app_role)` SECURITY DEFINER function. RLS.
- `complaints` — id, user_id, image_url, description, category, department, priority ('low'|'medium'|'high'|'critical'), status ('pending'|'under_review'|'assigned'|'in_progress'|'resolved'|'closed'), location (text), ai_analysis (jsonb), created_at, updated_at.
- Storage bucket `complaint-images` (public read).
- RLS: citizens read/write their own complaints; admins read/write all; profiles readable by owner + admins.
- Grants for `authenticated` + `service_role` on every table.

### Routes
- `/` — dark landing hero with CTA, features grid, how-it-works, footer
- `/auth` — sign in / sign up (email+password + Google via Lovable broker)
- `/_authenticated/dashboard` — citizen home: "Report new issue" + "My complaints" list
- `/_authenticated/report` — upload image, description, optional location → calls AI server fn → creates complaint
- `/_authenticated/complaints/$id` — complaint detail + status timeline
- `/_authenticated/admin` — admin gate (checks has_role admin), all complaints with filters (status, department, priority), inline status update
- `/api/public/*` — none needed for MVP
- `sitemap.xml`, `robots.txt`

### AI server functions (`src/lib/*.functions.ts`)
- `analyzeComplaint({ imageUrl, description })` — calls Lovable AI Gateway with Gemini 2.5 Flash, structured output schema `{ category, department, priority, summary }`. Returns for preview before saving.
- `createComplaint` — auth-required, inserts row after AI analysis.
- `updateComplaintStatus` — auth-required, admin role check via `has_role` RPC.

### Head metadata
Per-route `head()` with distinct title/description/OG on `/`, `/auth`, `/report`, `/admin`.

### Out of scope (future)
GPS auto-location, duplicate detection, notifications, multilingual, chatbot, heatmap.

### Files to create/modify (high level)
- `src/styles.css` — dark neon design system tokens
- `src/routes/__root.tsx` — real metadata, keep providers
- `src/routes/index.tsx` — landing
- `src/routes/auth.tsx`, `src/routes/_authenticated/dashboard.tsx`, `report.tsx`, `complaints.$id.tsx`, `admin.tsx`
- `src/components/` — Navbar, ComplaintCard, StatusBadge, PriorityBadge, ImageUploader
- `src/lib/complaints.functions.ts`, `src/lib/ai-gateway.server.ts`
- SQL migration for schema + RLS + trigger + storage bucket

Shall I proceed?