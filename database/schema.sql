-- SQL Schema DDL Baseline for PostgreSQL

-- Enums Definition
CREATE TYPE "Role" AS ENUM ('ADMIN', 'INSTRUCTOR', 'MENTOR', 'STUDENT', 'ORGANIZATION', 'MODERATOR', 'GUEST');
CREATE TYPE "Difficulty" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT');
CREATE TYPE "PlanType" AS ENUM ('FREE', 'PREMIUM', 'ENTERPRISE');
CREATE TYPE "VMStatus" AS ENUM ('PROVISIONING', 'RUNNING', 'STOPPED', 'TERMINATED');

-- Users Table
CREATE TABLE "User" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "email" VARCHAR(255) UNIQUE NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "role" "Role" DEFAULT 'STUDENT',
    "isEmailVerified" BOOLEAN DEFAULT FALSE,
    "emailVerifyToken" VARCHAR(255),
    "resetToken" VARCHAR(255),
    "resetTokenExpiry" TIMESTAMP,
    "mfaSecret" VARCHAR(255),
    "mfaEnabled" BOOLEAN DEFAULT FALSE,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- User Profiles Table
CREATE TABLE "UserProfile" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID UNIQUE NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "xp" INTEGER DEFAULT 0,
    "level" INTEGER DEFAULT 1,
    "streak" INTEGER DEFAULT 0,
    "coins" INTEGER DEFAULT 0,
    "lastActive" TIMESTAMP DEFAULT NOW()
);

-- User Sessions Table
CREATE TABLE "UserSession" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "refreshToken" VARCHAR(255) UNIQUE NOT NULL,
    "userAgent" VARCHAR(255) NOT NULL,
    "ipAddress" VARCHAR(45) NOT NULL,
    "createdAt" TIMESTAMP DEFAULT NOW(),
    "expiresAt" TIMESTAMP NOT NULL
);

-- Courses Table
CREATE TABLE "Course" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "difficulty" "Difficulty" NOT NULL,
    "bannerImage" VARCHAR(255),
    "xpReward" INTEGER DEFAULT 100,
    "createdAt" TIMESTAMP DEFAULT NOW()
);

-- Modules Table
CREATE TABLE "Module" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "courseId" UUID NOT NULL REFERENCES "Course"("id") ON DELETE CASCADE,
    "title" VARCHAR(255) NOT NULL,
    "order" INTEGER NOT NULL
);

-- Lessons Table
CREATE TABLE "Lesson" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "moduleId" UUID NOT NULL REFERENCES "Module"("id") ON DELETE CASCADE,
    "title" VARCHAR(255) NOT NULL,
    "contentHtml" TEXT NOT NULL,
    "videoUrl" VARCHAR(255),
    "pdfUrl" VARCHAR(255),
    "order" INTEGER NOT NULL
);

-- Quizzes Table
CREATE TABLE "Quiz" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "lessonId" UUID NOT NULL REFERENCES "Lesson"("id") ON DELETE CASCADE,
    "question" TEXT NOT NULL,
    "options" TEXT[] NOT NULL,
    "correctOption" INTEGER NOT NULL,
    "explanation" TEXT
);

-- Labs Table
CREATE TABLE "Lab" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "objectives" TEXT[] NOT NULL,
    "hints" TEXT[] NOT NULL,
    "walkthrough" TEXT NOT NULL,
    "difficulty" "Difficulty" NOT NULL,
    "flagHash" VARCHAR(255) NOT NULL,
    "xpReward" INTEGER DEFAULT 50,
    "dockerImage" VARCHAR(255) NOT NULL
);

-- Indexes for performance optimization
CREATE INDEX "idx_user_email" ON "User" ("email");
CREATE INDEX "idx_usersession_token" ON "UserSession" ("refreshToken");
CREATE INDEX "idx_course_difficulty" ON "Course" ("difficulty");
