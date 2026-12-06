import type { Express, Request, Response } from "express";
import CoursesDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";
import ModulesDao from "../Modules/dao";
import AssignmentsDao from "../Assignments/dao";

export default function CourseRoutes(app: Express) {
  const dao = CoursesDao();
  const enrollmentsDao = EnrollmentsDao();
  const modulesDao = ModulesDao();
  const assignmentsDao = AssignmentsDao();

  // Courses
  const findAllCourses = async (req: Request, res: Response) => {
    res.json(await dao.findAllCourses());
  };
  const findCourseById = async (req: Request, res: Response) => {
    const course = await dao.findCourseById(req.params.courseId as string);
    if (!course) {
      res.sendStatus(404);
      return;
    }
    res.json(course);
  };
  const createCourse = async (req: Request, res: Response) => {
    const course = await dao.createCourse(req.body);
    const currentUser = req.session.currentUser;
    if (currentUser) {
      await enrollmentsDao.enrollUserInCourse(currentUser._id, course._id);
    }
    res.json(course);
  };
  const deleteCourse = async (req: Request, res: Response) => {
    const ok = await dao.deleteCourse(req.params.courseId as string);
    if (!ok) {
      res.status(404).json({ message: `Unable to delete course ${req.params.courseId}` });
      return;
    }
    res.sendStatus(200);
  };
  const updateCourse = async (req: Request, res: Response) => {
    const courseId = req.params.courseId as string;
    const updated = await dao.updateCourse(courseId, req.body);
    if (!updated) {
      res.status(404).json({ message: `Unable to update course ${courseId}` });
      return;
    }
    res.json(updated);
  };
  // People enrolled in a course
  const findUsersForCourse = async (req: Request, res: Response) => {
    res.json(await enrollmentsDao.findUsersForCourse(req.params.courseId as string));
  };
  // All enrollment records
  const findAllEnrollments = async (req: Request, res: Response) => {
    res.json(await enrollmentsDao.findAllEnrollments());
  };

  // Modules of a course
  const findModulesForCourse = async (req: Request, res: Response) => {
    res.json(await modulesDao.findModulesForCourse(req.params.courseId as string));
  };
  const createModuleForCourse = async (req: Request, res: Response) => {
    const courseId = req.params.courseId as string;
    if (!(await dao.findCourseById(courseId))) {
      res.status(404).json({ message: `No course ${courseId}` });
      return;
    }
    res.json(await modulesDao.createModule({ ...req.body, course: courseId }));
  };

  // Assignments of a course
  const findAssignmentsForCourse = async (req: Request, res: Response) => {
    res.json(await assignmentsDao.findAssignmentsForCourse(req.params.courseId as string));
  };
  const createAssignmentForCourse = async (req: Request, res: Response) => {
    const courseId = req.params.courseId as string;
    if (!(await dao.findCourseById(courseId))) {
      res.status(404).json({ message: `No course ${courseId}` });
      return;
    }
    res.json(await assignmentsDao.createAssignment({ ...req.body, course: courseId }));
  };

  app.get("/api/courses", findAllCourses);
  app.post("/api/courses", createCourse);
  app.get("/api/enrollments", findAllEnrollments);
  app.get("/api/courses/:courseId", findCourseById);
  app.delete("/api/courses/:courseId", deleteCourse);
  app.put("/api/courses/:courseId", updateCourse);
  app.get("/api/courses/:courseId/users", findUsersForCourse);
  app.get("/api/courses/:courseId/modules", findModulesForCourse);
  app.post("/api/courses/:courseId/modules", createModuleForCourse);
  app.get("/api/courses/:courseId/assignments", findAssignmentsForCourse);
  app.post("/api/courses/:courseId/assignments", createAssignmentForCourse);
}
