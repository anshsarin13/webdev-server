import type { Express, Request, Response } from "express";
import type { User } from "../Database";
import UsersDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";
import CoursesDao from "../Courses/dao";

declare module "express-session" {
  interface SessionData {
    currentUser?: User;
  }
}

export default function UserRoutes(app: Express) {
  const dao = UsersDao();
  const enrollmentsDao = EnrollmentsDao();
  const coursesDao = CoursesDao();

  // "current" in the path means the signed-in user.
  const resolveUserId = (req: Request) => {
    const { uid } = req.params as { uid: string };
    return uid === "current" ? req.session.currentUser?._id : uid;
  };

  const signup = async (req: Request, res: Response) => {
    const { username, password } = req.body ?? {};
    if (!username || !password) {
      res.status(400).json({ message: "Username and password are required" });
      return;
    }
    if (await dao.findUserByUsername(username)) {
      res.status(400).json({ message: "Username already in use" });
      return;
    }
    const currentUser = await dao.createUser(req.body);
    req.session.currentUser = currentUser;
    res.json(currentUser);
  };

  const signin = async (req: Request, res: Response) => {
    const { username, password } = req.body ?? {};
    const currentUser = await dao.findUserByCredentials(username, password);
    if (!currentUser) {
      res.status(401).json({ message: "Unable to login. Check your username and password." });
      return;
    }
    req.session.currentUser = currentUser;
    res.json(currentUser);
  };

  const signout = (req: Request, res: Response) => {
    req.session.destroy(() => {
      res.sendStatus(200);
    });
  };

  const profile = (req: Request, res: Response) => {
    const currentUser = req.session.currentUser;
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    res.json(currentUser);
  };

  const findAllUsers = async (req: Request, res: Response) => {
    const { role, name } = req.query;
    // /api/users?role=FACULTY and /api/users?name=ste
    if (typeof role === "string" && role) {
      res.json(await dao.findUsersByRole(role));
      return;
    }
    if (typeof name === "string" && name) {
      res.json(await dao.findUsersByPartialName(name));
      return;
    }
    res.json(await dao.findAllUsers());
  };

  const findUserById = async (req: Request, res: Response) => {
    const user = await dao.findUserById(req.params.userId as string);
    if (!user) {
      res.sendStatus(404);
      return;
    }
    res.json(user);
  };

  const createUser = async (req: Request, res: Response) => {
    res.json(await dao.createUser(req.body));
  };

  const updateUser = async (req: Request, res: Response) => {
    const userId = req.params.userId as string;
    const updated = await dao.updateUser(userId, req.body);
    if (!updated) {
      res.status(404).json({ message: `Unable to update user ${userId}` });
      return;
    }
    if (req.session.currentUser?._id === userId) {
      req.session.currentUser = updated;
    }
    res.json(updated);
  };

  const deleteUser = async (req: Request, res: Response) => {
    const ok = await dao.deleteUser(req.params.userId as string);
    res.sendStatus(ok ? 200 : 404);
  };

  // Enrollments
  const findCoursesForUser = async (req: Request, res: Response) => {
    const userId = resolveUserId(req);
    if (!userId) {
      res.sendStatus(401);
      return;
    }
    res.json(await enrollmentsDao.findCoursesForUser(userId));
  };
  const enrollUserInCourse = async (req: Request, res: Response) => {
    const userId = resolveUserId(req);
    if (!userId) {
      res.sendStatus(401);
      return;
    }
    const { cid } = req.params as { cid: string };
    if (!(await coursesDao.findCourseById(cid))) {
      res.status(404).json({ message: `No course ${cid}` });
      return;
    }
    res.json(await enrollmentsDao.enrollUserInCourse(userId, cid));
  };
  const unenrollUserFromCourse = async (req: Request, res: Response) => {
    const userId = resolveUserId(req);
    if (!userId) {
      res.sendStatus(401);
      return;
    }
    const { cid } = req.params as { cid: string };
    const ok = await enrollmentsDao.unenrollUserFromCourse(userId, cid);
    if (!ok) {
      res.status(404).json({ message: "Not enrolled in that course" });
      return;
    }
    res.sendStatus(200);
  };

  app.post("/api/users/signup", signup);
  app.post("/api/users/signin", signin);
  app.post("/api/users/signout", signout);
  app.post("/api/users/profile", profile);
  app.get("/api/users/profile", profile);
  app.get("/api/users", findAllUsers);
  app.post("/api/users", createUser);
  app.get("/api/users/:userId", findUserById);
  app.put("/api/users/:userId", updateUser);
  app.delete("/api/users/:userId", deleteUser);
  app.get("/api/users/:uid/courses", findCoursesForUser);
  app.post("/api/users/:uid/courses/:cid", enrollUserInCourse);
  app.delete("/api/users/:uid/courses/:cid", unenrollUserFromCourse);
}
