# SecureAxis - Modern Cybersecurity Learning Platform Architecture & Plan

SecureAxis is a premium, modern, and scalable cybersecurity education platform. This document defines the application architecture, database schema, API structure, folder structure, UI wireframes, component hierarchy, and a modular implementation roadmap to guide the platform's development.

The platform is designed to look and feel premium (similar to Hack The Box, TryHackMe, and PortSwigger Academy) with a dark theme, neon colors, glassmorphism, and responsive layouts.

## User Review Required

Please review the architectural choices and development phase priorities. Specifically:
> [!IMPORTANT]
> **Monorepo Architecture**: We propose a monorepo setup using npm workspaces or TurboRepo to separate the Next.js frontend (`apps/web`), the Express backend (`apps/server`), and a shared database configuration (`packages/database` using Prisma). This provides scalability and clean separation of concerns.
> 
> **Lab Environment Architecture**: Running interactive labs and launching VMs (Kali, Parrot OS, etc.) in the browser requires a backend virtualization orchestrator. For this plan, we define the schemas and APIs to orchestrate this (e.g., interfacing with a Kubernetes cluster or Docker daemon via a secure Agent/Worker node). Actual orchestration code will interact with these APIs securely.
> 
> **AI Cyber Assistant**: We outline a service layout that interfaces with a LLM provider (e.g., Gemini or OpenAI) using semantic search (RAG) over a database of CVEs, Linux commands, and security handbooks.

## Open Questions

> [!WARNING]
> 1. **Infrastructure Hosting**: Will the Docker/Kubernetes lab environment run on local hardware or AWS? (AWS ECS/EKS with dynamic container spawning is highly recommended for security).
> 2. **Built-in Interactive Tools**: Should the Nmap, DNS Lookup, and Directory Brute Force tools execute from the user's browser, the server-side API, or inside a transient lab container? (Running active scanning from the server-side IP may trigger abuse alerts, so spawning these from within the student's sandbox/lab workspace is recommended).

---

## Proposed Changes

We will create a multi-package monorepo workspace in the root directory:
[d:/SecureAxis](file:///d:/SecureAxis).

### [Monorepo Foundation]

#### [NEW] [package.json](file:///d:/SecureAxis/package.json)
Workspace configuration file defining client, server, and shared package dependencies.

#### [NEW] [pnpm-workspace.yaml](file:///d:/SecureAxis/pnpm-workspace.yaml)
Defines workspaces for packages: `apps/web`, `apps/server`, and `packages/db`.

---

### [Database Component (Prisma)]

The database package will contain the Prisma schema and the generated client. Below is the complete relational database schema designed for gamification, courses, labs, CTFs, career tracks, and VM orchestration.

#### [NEW] [schema.prisma](file:///d:/SecureAxis/packages/db/prisma/schema.prisma)
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  STUDENT
  INSTRUCTOR
  ADMIN
}

enum Difficulty {
  BEGINNER
  INTERMEDIATE
  ADVANCED
  EXPERT
}

enum PlanType {
  FREE
  PREMIUM
  ENTERPRISE
}

enum ChallengeType {
  JEOPARDY
  BOOT2ROOT
}

enum VMStatus {
  STOPPED
  PROVISIONING
  RUNNING
  TERMINATED
}

model User {
  id               String           @id @default(uuid())
  email            String           @unique
  passwordHash     String?
  name             String
  role             Role             @default(STUDENT)
  isEmailVerified  Boolean          @default(false)
  googleId         String?          @unique
  githubId         String?          @unique
  createdAt        DateTime         @default(now())
  updatedAt        DateTime         @updatedAt
  
  // Profile & Gamification
  profile          UserProfile?
  
  // Progress & Subscriptions
  enrollments      Enrollment[]
  labSubmissions   LabSubmission[]
  vmInstances      VMInstance[]
  ctfSubmissions   CtfSubmission[]
  certificates     Certificate[]
  payments         Payment[]
  notes            SavedNote[]
  
  // Community & Social
  threads          Thread[]
  comments         Comment[]
  teams            TeamMember[]
  
  // Auth Metadata
  mfaSecret        String?
  mfaEnabled       Boolean          @default(false)
  auditLogs        AuditLog[]
}

model UserProfile {
  id               String           @id @default(uuid())
  userId           String           @unique
  user             User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  xp               Int              @default(0)
  level            Int              @default(1)
  streak           Int              @default(0)
  lastActive       DateTime         @default(now())
  coins            Int              @default(0)
  badges           UserBadge[]
  achievements     UserAchievement[]
}

model Course {
  id               String           @id @default(uuid())
  title            String
  description      String
  difficulty       Difficulty
  bannerImage      String?
  xpReward         Int              @default(100)
  createdAt        DateTime         @default(now())
  modules          Module[]
  enrollments      Enrollment[]
}

model Module {
  id               String           @id @default(uuid())
  courseId         String
  course           Course           @relation(fields: [courseId], references: [id], onDelete: Cascade)
  title            String
  order            Int
  lessons          Lesson[]
}

model Lesson {
  id               String           @id @default(uuid())
  moduleId         String
  module           Module           @relation(fields: [moduleId], references: [id], onDelete: Cascade)
  title            String
  contentHtml      String
  videoUrl         String?
  pdfUrl           String?
  order            Int
  quizzes          Quiz[]
  flashcards       Flashcard[]
}

model Quiz {
  id               String           @id @default(uuid())
  lessonId         String
  lesson           Lesson           @relation(fields: [lessonId], references: [id], onDelete: Cascade)
  question         String
  options          String[]         // JSON array of options
  correctOption    Int
  explanation      String?
}

model Flashcard {
  id               String           @id @default(uuid())
  lessonId         String
  lesson           Lesson           @relation(fields: [lessonId], references: [id], onDelete: Cascade)
  front            String
  back             String
}

model Enrollment {
  id               String           @id @default(uuid())
  userId           String
  user             User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  courseId         String
  course           Course           @relation(fields: [courseId], references: [id], onDelete: Cascade)
  completedLessons String[]         // Array of completed lesson IDs
  progressPercent  Float            @default(0.0)
  startedAt        DateTime         @default(now())
  completedAt      DateTime?
}

model Lab {
  id               String           @id @default(uuid())
  title            String
  description      String
  objectives       String[]
  hints            String[]
  walkthrough      String
  difficulty       Difficulty
  flag             String           // Hashed verification flag
  xpReward         Int              @default(50)
  dockerImage      String           // Reference for spawning
  submissions      LabSubmission[]
}

model LabSubmission {
  id               String           @id @default(uuid())
  userId           String
  user             User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  labId            String
  lab              Lab              @relation(fields: [labId], references: [id], onDelete: Cascade)
  isCorrect        Boolean
  submittedFlag    String
  submittedAt      DateTime         @default(now())
}

model VMInstance {
  id               String           @id @default(uuid())
  userId           String
  user             User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  templateName     String           // Kali, Parrot, Windows, Metasploitable, etc.
  instanceIp       String?
  status           VMStatus         @default(PROVISIONING)
  createdAt        DateTime         @default(now())
  expiresAt        DateTime
}

model CtfChallenge {
  id               String           @id @default(uuid())
  title            String
  category         String           // Web, Reverse, Pwn, Crypto, OSINT, Forensic
  description      String
  flag             String           // Flag to verify
  points           Int
  hints            String[]
  submissions      CtfSubmission[]
}

model CtfSubmission {
  id               String           @id @default(uuid())
  userId           String
  user             User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  challengeId      String
  challenge        CtfChallenge     @relation(fields: [challengeId], references: [id], onDelete: Cascade)
  isCorrect        Boolean
  submittedAt      DateTime         @default(now())
}

model Team {
  id               String           @id @default(uuid())
  name             String           @unique
  joinCode         String           @unique
  members          TeamMember[]
}

model TeamMember {
  id               String           @id @default(uuid())
  teamId           String
  team             Team             @relation(fields: [teamId], references: [id], onDelete: Cascade)
  userId           String           @unique
  user             User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  isLeader         Boolean          @default(false)
}

model Certificate {
  id               String           @id @default(uuid())
  userId           String
  user             User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  title            String
  issueDate        DateTime         @default(now())
  credentialUrl    String           @unique
}

model Badge {
  id               String           @id @default(uuid())
  name             String           @unique
  description      String
  iconUrl          String
  profiles         UserBadge[]
}

model UserBadge {
  id               String           @id @default(uuid())
  profileId        String
  profile          UserProfile      @relation(fields: [profileId], references: [id], onDelete: Cascade)
  badgeId          String
  badge            Badge            @relation(fields: [badgeId], references: [id], onDelete: Cascade)
  earnedAt         DateTime         @default(now())
}

model Achievement {
  id               String           @id @default(uuid())
  name             String           @unique
  description      String
  xpReward         Int
  profiles         UserAchievement[]
}

model UserAchievement {
  id               String           @id @default(uuid())
  profileId        String
  profile          UserProfile      @relation(fields: [profileId], references: [id], onDelete: Cascade)
  achievementId    String
  achievement      Achievement      @relation(fields: [achievementId], references: [id], onDelete: Cascade)
  earnedAt         DateTime         @default(now())
}

model SavedNote {
  id               String           @id @default(uuid())
  userId           String
  user             User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  title            String
  content          String
  updatedAt        DateTime         @updatedAt
}

model Thread {
  id               String           @id @default(uuid())
  userId           String
  user             User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  title            String
  content          String
  category         String
  createdAt        DateTime         @default(now())
  comments         Comment[]
}

model Comment {
  id               String           @id @default(uuid())
  threadId         String
  thread           Thread           @relation(fields: [threadId], references: [id], onDelete: Cascade)
  userId           String
  user             User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  content          String
  createdAt        DateTime         @default(now())
}

model Payment {
  id               String           @id @default(uuid())
  userId           String
  user             User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  amount           Float
  currency         String           @default("USD")
  planType         PlanType
  status           String           // succeeded, failed, pending
  createdAt        DateTime         @default(now())
}

model AuditLog {
  id               String           @id @default(uuid())
  userId           String
  user             User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  action           String
  ipAddress        String
  timestamp        DateTime         @default(now())
}
```

---

### [Backend Component (Express)]

The backend serves an Express API built with TypeScript. It enforces secure JWT token exchanges, role-based controls, input validation via Zod, and rate limiting.

#### [NEW] [index.ts](file:///d:/SecureAxis/apps/server/src/index.ts)
The entrypoint of the backend server. It registers CORS policies, rate limiting, and all router endpoints.

#### [NEW] [auth.controller.ts](file:///d:/SecureAxis/apps/server/src/controllers/auth.controller.ts)
Handles local login/register, Google/GitHub OAuth callback processing, MFA verification, and JWT session issuing.

#### [NEW] [lab.controller.ts](file:///d:/SecureAxis/apps/server/src/controllers/lab.controller.ts)
Handles lab status, flags validation, and orchestration commands sent to VM services.

#### [NEW] [ai.controller.ts](file:///d:/SecureAxis/apps/server/src/controllers/ai.controller.ts)
Implements endpoints for the AI Mentor. It routes prompts to the Gemini SDK and maintains chat history.

#### [NEW] [routes.ts](file:///d:/SecureAxis/apps/server/src/routes/routes.ts)
Binds routers together under standard REST endpoints: `/api/v1/auth`, `/api/v1/courses`, `/api/v1/labs`, `/api/v1/playground`, `/api/v1/tools`, `/api/v1/ai`.

---

### [Frontend Component (Next.js)]

A Next.js front-end using standard App Router conventions. Stylings are built with Tailwind CSS combined with custom CSS for cyberpunk glassmorphism themes.

#### [NEW] [layout.tsx](file:///d:/SecureAxis/apps/web/src/app/layout.tsx)
Core HTML document layout. Mounts the global CSS, custom fonts (Inter/Orbitron), and sets up dark mode context.

#### [NEW] [page.tsx](file:///d:/SecureAxis/apps/web/src/app/page.tsx)
The landing page containing:
* Floating particles/Grid mesh animated backdrop
* Tech Hero header with glowing CTA button
* Feature cards using glassmorphism styling
* Course preview carousel & roadmap summaries

#### [NEW] [global.css](file:///d:/SecureAxis/apps/web/src/app/global.css)
The central stylesheet defining custom CSS utility classes, cyberpunk glow variables, and keyframe animations for background mesh.

#### [NEW] [dashboard/page.tsx](file:///d:/SecureAxis/apps/web/src/app/dashboard/page.tsx)
Student portal showing current learning path progress, XP points counter, active streak tracker, achievements grid, and a daily challenges list.

#### [NEW] [tools/page.tsx](file:///d:/SecureAxis/apps/web/src/app/tools/page.tsx)
Interactive playground for built-in helper tools (Hash Generator, Base64 Encoder, JWT Decoder, Exploit Search, HTTP Header Viewer, Subdomain finder UI).

#### [NEW] [labs/page.tsx](file:///d:/SecureAxis/apps/web/src/app/labs/page.tsx)
Interactive Lab view displaying instructions, Objectives checklists, flag submission forms, and web shell/workspace widgets.

---

## Folder Structure

The complete folder tree for the SecureAxis workspace:

```text
SecureAxis/
├── package.json
├── pnpm-workspace.yaml
├── apps/
│   ├── web/                     # Next.js Frontend
│   │   ├── package.json
│   │   ├── src/
│   │   │   ├── app/             # App Router pages
│   │   │   │   ├── global.css
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── page.tsx     # Landing Page
│   │   │   │   ├── login/
│   │   │   │   ├── register/
│   │   │   │   ├── dashboard/   # User Dashboard
│   │   │   │   ├── roadmaps/    # Interactive Roadmaps
│   │   │   │   ├── courses/     # Lessons & Quizzes
│   │   │   │   ├── labs/        # Browser-based Labs
│   │   │   │   ├── tools/       # Cybersecurity Tools
│   │   │   │   ├── playground/  # Secure payload/hash testing
│   │   │   │   ├── ai-mentor/   # AI Chat assistant
│   │   │   │   └── ctf/         # CTF Platforms & Scores
│   │   │   └── components/      # UI components (Glassmorphism card, glowing button)
│   │   └── tailwind.config.js
│   │
│   └── server/                  # Node.js + Express Backend
│       ├── package.json
│       ├── src/
│       │   ├── index.ts         # App entrypoint
│       │   ├── controllers/     # Controller layers
│       │   ├── middleware/      # Rate-limiting, RBAC validation
│       │   └── routes/          # Express Routers
│       └── tsconfig.json
│
└── packages/
    └── db/                      # Shared database layer
        ├── package.json
        ├── prisma/
        │   └── schema.prisma
        └── src/
            └── index.ts         # PrismaClient exporter
```

---

## UI Wireframes & Component Hierarchy

### Page Outlines

#### Landing Page Layout
* **Header**: Logo (SecureAxis), Navigation links (Roadmaps, Courses, Labs, CTF, Built-in Tools, Pricing), "Login" and "Get Started" buttons.
* **Hero Section**: Cyberpunk grid mesh background. Glowing title: `SECURE YOUR ENTRYWAY INTO CYBERSPACE`. Input field to try the immediate hash decoder.
* **Statistics**: Active Hackers, Solved Challenges, Defeated Flags.
* **Roadmaps Explorer**: Interactive node grid showcasing Path (e.g. Red Team, Bug Bounty) where users can click to see milestones.

#### User Dashboard Layout
* **Sidebar**: Profile Avatar, Level indicator, XP bar, Streak (🔥 days), Navigation.
* **Main Pane**: Row of progress trackers. Two grids: "Active Courses" (with resume button) and "Daily Challenges" (quizzes and labs).
* **Right Pane**: Upcoming Live Events and AI Mentor's recommended next steps.

---

## Verification Plan

### Automated Tests
* Unit tests for backend endpoints (e.g. validation checks for JWT parsing and Base64 routines) using Jest/Supertest.
* Integration checks verifying the Prisma database schema connections.

### Manual Verification
* Deploy a test version of the Express server and the Next.js client locally.
* Test responsiveness across desktop and mobile screens.
* Verify user login flow, interactive tools (e.g., generating hashes, base64 operations), and AI assistant chats.
