# LabourLink — Implementation Plan

A full-stack Trust Infrastructure platform for informal/construction workers. Workers build a verifiable work identity via ratings, skill badges, and a trust score. Contractors post jobs and hire verified workers.

> [!IMPORTANT]
> **New additions (v2):** Worker Work History page, AI Resume Generator (PDF download), Contractor Workforce History, Contractor Analytics Dashboard, Worker Earnings Tracker, Notifications Center, Endorsements page.

## Proposed Changes

### Client Setup

#### [NEW] client/ (Vite + React project)
- Scaffolded with `npm create vite@latest` using React template
- TailwindCSS configured with custom industrial theme
- Google Fonts: Syne, DM Sans, JetBrains Mono
- Custom Tailwind colors: `orange-accent: #F97316`, `trust-blue: #3B82F6`, `bg-dark: #0F0F0F`, `card: #1F2937`

---

### Firebase Layer

#### [NEW] client/src/firebase/config.js
- Initialize Firebase app with env vars
- Export `auth`, `db` (Firestore), `storage` instances

#### [NEW] client/src/firebase/auth.js
- `signInWithPhoneNumber()` helper
- `signInWithGoogle()` helper
- `signOut()` helper

#### [NEW] client/src/firebase/firestore.js
- CRUD helpers: `getUser`, `createUser`, `updateUser`
- `createJob`, `getJob`, `getJobs`
- `createApplication`, `updateApplicationStatus`
- `createRating`, `updateWorkerAfterRating`

---

### Auth & Context

#### [NEW] client/src/context/AuthContext.jsx
- Wraps app with `onAuthStateChanged` listener
- Checks Firestore for user doc on login
- Redirects to `/onboarding` if new user, else to role dashboard
- Exposes: `currentUser`, `userDoc`, `loading`

#### [NEW] client/src/pages/Login.jsx
- Toggle: Worker (Phone OTP) | Contractor (Google Sign-In)
- Phone OTP: country code + number input → `signInWithPhoneNumber` → OTP input
- Google: `signInWithPopup`
- Minimal mobile-first layout

#### [NEW] client/src/pages/Onboarding.jsx
- Step 1: Choose role (Worker / Contractor)
- Step 2: Name, phone (pre-filled if phone auth), location
- Step 3 (Worker only): Skill selection
- Geocodes location using OpenCage API → saves lat/lng
- Creates `users/{uid}` doc in Firestore

---

### Utility Functions

#### [NEW] client/src/utils/distance.js
```js
// Haversine formula
export function getDistanceKm(lat1, lng1, lat2, lng2): number
```

#### [NEW] client/src/utils/trustScore.js
```js
// trustScore = avgRating/5*40 + min(jobsCompleted,20)/20*35 + skillCount/10*25
export function calculateTrustScore({ avgRating, jobsCompleted, skills }): number
export function getUpdatedBadges(userDoc, ratings): string[]
```
Badge auto-assignment:
- "Verified Worker" → phone verified + 1+ job
- "Top Rated" → avgRating ≥ 4.5 AND jobs ≥ 3
- "Fast Worker" → "Fast" tag in 2+ ratings
- "Mason Expert" → masonry skill + jobs ≥ 3
- "Rising Star" → first 3 jobs all rated ≥ 4

---

### Real-Time Hooks

#### [NEW] client/src/hooks/useJobs.js
- `onSnapshot` on `jobs` where `status == "open"`
- Sorts by distance (Haversine) + trust match
- Returns `{ jobs, loading }`

#### [NEW] client/src/hooks/useWorkerProfile.js
- `onSnapshot` on `users/{workerId}` doc
- Returns live `{ worker, loading }`

---

### UI Components

#### [NEW] client/src/components/TrustScoreCircle.jsx
- SVG circle with animated `stroke-dashoffset`
- Color: red (<40) → yellow (40–70) → green (>70)
- Displays score number in JetBrains Mono

#### [NEW] client/src/components/JobCard.jsx
- Left colored skill-icon strip, bold pay, distance chip
- Urgent badge overlay, Apply button

#### [NEW] client/src/components/WorkerCard.jsx
- Name, photo, TrustScore, badges, match %

#### [NEW] client/src/components/BadgeChip.jsx
- Pill with emoji + label, gold border for premium badges

#### [NEW] client/src/components/SkillBadge.jsx
- Orange pill with skill icon

#### [NEW] client/src/components/ProofUploader.jsx
- Side-by-side Before/After upload boxes using Firebase Storage

#### [NEW] client/src/components/RatingModal.jsx
- Star rating + tag selector + feedback text

#### [NEW] client/src/components/Navbar.jsx
- Responsive nav with role-aware links
- Mobile hamburger menu

#### [NEW] client/src/components/LoadingSpinner.jsx
- Animated orange spinner

---

### Frontend Pages

#### [NEW] Landing.jsx (/)
- Hero: "Your Work History is Your Resume"
- Dark industrial bg, orange CTA buttons
- 3 animated feature cards

#### [NEW] WorkerDashboard.jsx (/worker)
- Large animated TrustScoreCircle
- Stats: Jobs Done | Avg Rating | Skills Count
- Recent jobs timeline
- Skill badges row
- "Find Jobs" CTA

#### [NEW] ContractorDashboard.jsx (/contractor)
- Active jobs list with applicant counts
- "Post New Job" CTA
- Quick stats

#### [NEW] JobFeed.jsx (/jobs)
- Real-time via `useJobs` hook (onSnapshot)
- Filter bar: skill | radius | urgency
- Job cards sorted by distance + trust

#### [NEW] JobDetail.jsx (/jobs/:jobId)
- Full description, contractor info, location
- Apply / Already Applied / Accepted status chip

#### [NEW] WorkerProfile.jsx (/profile/:workerId)
- TrustScoreCircle (large)
- Badges, AI-extracted + self-declared skills
- Work gallery (before/after photos)
- Job history timeline, all ratings

#### [NEW] PostJob.jsx (/post-job)
- Form: title, skill, description, location, pay, urgency
- Geocodes location with OpenCage API
- Saves to `jobs/{id}` in Firestore

#### [NEW] ApplicantsList.jsx (/jobs/:jobId/applicants)
- Lists applicants with TrustScore + MatchScore
- Match = skill(40%) + distance(30%) + trust(30%)
- "Hire" button sets `assignedWorkerId` + `status: accepted`

#### [NEW] RateWorker.jsx (/rate/:jobId)
- Star rating, tag selector, feedback textarea
- Before/After photo upload via ProofUploader
- On submit: save rating → POST /api/ai/extract-skills → update worker doc

---

### New Pages (v2)

#### [NEW] WorkerHistory.jsx (/worker/history)
- **Complete timeline** of all jobs worker ever did (completed + in-progress)
- Filters: date range | skill category | contractor name | rating received
- Each timeline entry: job title, contractor, pay earned, skill used, rating received, date
- Color-coded by status: green (completed) | orange (in-progress) | grey (rejected)
- **Stats summary card** at top: total earnings, total jobs, avg rating over time chart
- Paginated (10 per page) with infinite scroll option
- Real-time via `onSnapshot` on `applications` collection filtered by `workerId`

#### [NEW] WorkerResume.jsx (/worker/resume)
- **AI-powered resume generation** from worker's Firestore profile + work history
- Preview panel: formatted resume with sections:
  → Header (name, photo, phone, location, trust score)
  → Skills (AI-extracted + self-declared with proficiency icons)
  → Work Experience (job timeline, ratings, proof photos)
  → Badges & Achievements (visual badge row)
  → Endorsements from contractors
- **"Generate with AI"** button → calls `POST /api/ai/generate-resume` → returns structured resume JSON
- **"Download PDF"** button → uses `react-to-pdf` or `jsPDF` to export resume as PDF
- **"Share Link"** button → generates public URL `/resume/:workerId` (read-only)
- Public resume page `/resume/:workerId` — no auth required, clean print-friendly layout

#### [NEW] ContractorWorkforceHistory.jsx (/contractor/workforce)
- **All workers who ever worked for this contractor** (past + current)
- Grouped by: current month | past 3 months | older
- Each worker entry:
  → Photo, name, TrustScore chip
  → Jobs completed for this contractor + total pay given
  → Avg rating given to this worker
  → Last worked date
  → Quick action: "Hire Again" | "View Profile" | "Rate" (if unrated job)
- Filter by: skill | rating given | job type
- Export as CSV button (contractor workforce report)

#### [NEW] ContractorAnalytics.jsx (/contractor/analytics)
- **Dashboard of hiring stats** for contractor:
  → Total jobs posted (by month — bar chart)
  → Total spend (pay given — line chart)
  → Top repeated workers (worker cards sorted by hire freq)
  → Skill distribution pie chart (which skills hired most)
  → Avg worker trust score over time
- Uses `recharts` for charts
- Date range picker: last 30 days / 90 days / all time

#### [NEW] WorkerEarnings.jsx (/worker/earnings)
- Earnings tracker for the worker:
  → Total earned (all time) in large number
  → Monthly earnings bar chart (recharts)
  → Earnings breakdown: per job, per skill, per contractor
  → "Upcoming" section: jobs in-progress with expected pay
- All computed from `jobs` collection where `assignedWorkerId == currentUser.uid`

#### [NEW] Notifications.jsx (/notifications)
- Real-time notification center (Firestore `notifications/{userId}/items` sub-collection)
- Notification types:
  → ✅ Application accepted
  → ❌ Application rejected
  → ⭐ New rating received
  → 💼 New job posted matching your skills (within radius)
  → 🏅 New badge earned
- Mark as read, clear all
- Badge count on Navbar icon

#### [NEW] Endorsements.jsx (/worker/endorsements)
- All endorsements received by worker from contractors
- Each card: contractor name, skill endorsed, endorsement text, date, job linked
- "Request Endorsement" button → sends notification to contractor
- Worker can share endorsement link

#### [NEW] PublicResume.jsx (/resume/:workerId) [No auth required]
- Clean, print-friendly public resume page
- Shareable link for workers to show contractors
- Shows: trust score, skills, work history, ratings, badges
- Print / Download PDF button

---

### App Routing

#### [NEW] client/src/App.jsx
- React Router v6 with nested routes
- Protected routes via `<PrivateRoute>` component
- Role-based redirect after login
- New routes added:
  - `/worker/history` — Worker Work History
  - `/worker/resume` — Resume Generator
  - `/worker/earnings` — Earnings Tracker
  - `/worker/endorsements` — Endorsements
  - `/contractor/workforce` — Contractor Workforce History
  - `/contractor/analytics` — Contractor Analytics
  - `/notifications` — Notifications
  - `/resume/:workerId` — Public Resume (no auth)

---

### Backend (Node.js + Express)

#### [NEW] server/server.js
- Express app, CORS, JSON body parser
- Mount routes: `/api/jobs`, `/api/users`, `/api/ratings`, `/api/ai`

#### [NEW] server/middleware/verifyToken.js
- Verifies Firebase ID token with Admin SDK
- Attaches `req.user` to request

#### [NEW] server/routes/jobs.js
- `GET /api/jobs` — list open jobs
- `POST /api/jobs` — create job (contractor only)
- `PATCH /api/jobs/:id` — update status

#### [NEW] server/routes/users.js
- `GET /api/users/:id` — get user profile
- `PATCH /api/users/:id` — update profile

#### [NEW] server/routes/ratings.js
- `POST /api/ratings` — create rating, trigger trust score recalc + badge update

#### [NEW] server/routes/ai.js
- `POST /api/ai/extract-skills` — OpenAI skill extraction
- `POST /api/ai/generate-resume` — GPT generates structured resume JSON from worker profile + history

#### [NEW] server/utils/skillExtractor.js
- Calls OpenAI gpt-3.5-turbo with structured prompt
- Returns `string[]` of extracted skills

#### [NEW] server/utils/resumeGenerator.js
- Accepts worker profile + job history + ratings + endorsements
- GPT-4 prompt: generates structured resume JSON with sections
- Returns `{ summary, skills, experience[], achievements[], endorsements[] }`

---

### ENV Files

#### [NEW] client/.env
```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_OPENCAGE_API_KEY=
VITE_API_BASE_URL=http://localhost:5000
VITE_RECHARTS_ENABLED=true
```

#### [NEW] server/.env
```
FIREBASE_PROJECT_ID=
FIREBASE_PRIVATE_KEY=
FIREBASE_CLIENT_EMAIL=
OPENAI_API_KEY=
PORT=5000
```

---

## Verification Plan

### Automated Logic Tests

Run trust score and distance utils directly:
```bash
# In /client directory after build
node -e "
const { calculateTrustScore } = require('./src/utils/trustScore.js');
console.log(calculateTrustScore({ avgRating: 5, jobsCompleted: 20, skills: ['a','b','c','d','e','f','g','h','i','j'] }));
// Expected: 100
console.log(calculateTrustScore({ avgRating: 0, jobsCompleted: 0, skills: [] }));
// Expected: 0
"
```

### Browser Verification (via Browser Tool)
After running `npm run dev` in `/client`:
1. Navigate to `http://localhost:5173` → verify Landing page renders with dark theme + orange CTAs
2. Navigate to `/login` → verify toggle between Worker/Contractor modes
3. Navigate to `/jobs` → verify job card layout and filter bar render
4. Navigate to `/profile/test123` → verify TrustScoreCircle and badge layout

### Manual User Verification
1. **Firebase Setup**: User must create a Firebase project, enable Phone Auth + Google Auth, and fill in `/client/.env`
2. **Backend Test**: Run `node server.js` in `/server`, call `POST /api/ai/extract-skills` with Postman/curl with a valid Firebase ID token
3. **End-to-end flow**: Register as Worker → complete onboarding → view Job Feed → apply to a job
