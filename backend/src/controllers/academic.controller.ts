import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import prisma from '../lib/db';
import { Difficulty } from '@prisma/client';

export const getCourses = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { difficulty } = req.query;
    const courses = await prisma.course.findMany({
      where: difficulty ? { difficulty: difficulty as Difficulty } : {},
      select: {
        id: true,
        title: true,
        description: true,
        difficulty: true,
        bannerImage: true,
        xpReward: true
      }
    });
    return res.status(200).json(courses);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const getCourseById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        modules: {
          orderBy: { order: 'asc' },
          include: {
            lessons: {
              orderBy: { order: 'asc' },
              include: {
                quizzes: true,
                flashcards: true
              }
            }
          }
        }
      }
    });

    if (!course) return res.status(404).json({ error: 'Course target not identified' });

    let enrollment = null;
    if (req.user) {
      enrollment = await prisma.enrollment.findFirst({
        where: { userId: req.user.id, courseId: id }
      });
    }

    return res.status(200).json({ course, enrollment });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const enrollCourse = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params; // course ID
    const userId = req.user!.id;

    const course = await prisma.course.findUnique({ where: { id } });
    if (!course) return res.status(404).json({ error: 'Course target not identified' });

    const existing = await prisma.enrollment.findFirst({
      where: { userId, courseId: id }
    });

    if (existing) {
      return res.status(200).json(existing);
    }

    const enrollment = await prisma.enrollment.create({
      data: {
        userId,
        courseId: id,
        completedLessons: []
      }
    });

    return res.status(201).json(enrollment);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const completeLesson = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { courseId, lessonId } = req.params;
    const { answerOptionIdx } = req.body; // optional quiz index
    const userId = req.user!.id;

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { quizzes: true }
    });

    if (!lesson) return res.status(404).json({ error: 'Lesson not found' });

    // Validate quiz answer if lesson contains quiz
    if (lesson.quizzes.length > 0 && answerOptionIdx !== undefined) {
      const quiz = lesson.quizzes[0];
      if (answerOptionIdx !== quiz.correctOption) {
        return res.status(400).json({ error: 'Incorrect quiz answer submission. Access denied.' });
      }
    }

    const enrollment = await prisma.enrollment.findFirst({
      where: { userId, courseId }
    });

    if (!enrollment) {
      return res.status(400).json({ error: 'Agent is not enrolled in this course track' });
    }

    // Toggle completed state
    let completedLessons = [...enrollment.completedLessons];
    if (!completedLessons.includes(lessonId)) {
      completedLessons.push(lessonId);
    }

    // Get total lessons count in course to compute percentage progress
    const totalLessons = await prisma.lesson.count({
      where: { module: { courseId } }
    });

    const progressPercent = Math.min(
      Math.round((completedLessons.length / (totalLessons || 1)) * 100 * 10) / 10,
      100
    );

    const isCourseFinished = progressPercent === 100 && enrollment.progressPercent < 100;

    const updated = await prisma.$transaction(async (tx) => {
      const enroll = await tx.enrollment.update({
        where: { id: enrollment.id },
        data: {
          completedLessons,
          progressPercent,
          completedAt: isCourseFinished ? new Date() : enrollment.completedAt
        }
      });

      // Award profile benefits (+50 XP for lesson verify)
      const xpReward = isCourseFinished ? 150 : 50;
      const coinsReward = isCourseFinished ? 30 : 10;

      const profile = await tx.userProfile.update({
        where: { userId },
        data: {
          xp: { increment: xpReward },
          coins: { increment: coinsReward }
        }
      });

      // Recalculate level thresholds
      const currentLevel = Math.floor(profile.xp / 500) + 1;
      if (currentLevel !== profile.level) {
        await tx.userProfile.update({
          where: { userId },
          data: { level: currentLevel }
        });
      }

      return { enroll, profile: { ...profile, level: currentLevel } };
    });

    return res.status(200).json(updated);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

// Return checkpoints roadmaps lists catalog
export const getRoadmaps = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const ROADMAPS_DICTIONARY = {
      "ethical-hacking": {
        title: "Ethical Hacking",
        phases: [
          { name: "Beginner", checkpoints: ["Introduction to Ethics", "Linux CLI Terminal", "Networking TCP/IP"] },
          { name: "Intermediate", checkpoints: ["OSINT Recon", "Nmap port-scanning", "Exploits Delivery"] },
          { name: "Advanced", checkpoints: ["Privilege Escalation", "Active Directory basics", "EDR evasion"] }
        ]
      },
      "web-security": {
        title: "Web Security",
        phases: [
          { name: "Beginner", checkpoints: ["HTTP request headers", "Cookie sessions", "CORS policy"] },
          { name: "Intermediate", checkpoints: ["SQL Injection", "Stored XSS", "CSRF vulnerability"] },
          { name: "Advanced", checkpoints: ["Server-Side Request Forgery", "XXE parsing", "Deserialization"] }
        ]
      }
    };
    return res.status(200).json(ROADMAPS_DICTIONARY);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};
