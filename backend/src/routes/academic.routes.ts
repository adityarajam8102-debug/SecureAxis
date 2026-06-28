import { Router } from 'express';
import {
  getCourses,
  getCourseById,
  enrollCourse,
  completeLesson,
  getRoadmaps
} from '../controllers/academic.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.get('/courses', getCourses);
router.get('/courses/:id', getCourseById);
router.post('/courses/:id/enroll', authenticate, enrollCourse);
router.post('/courses/:courseId/lessons/:lessonId/complete', authenticate, completeLesson);

// Roadmaps checkpoint catalogue
router.get('/roadmaps', getRoadmaps);

export default router;
