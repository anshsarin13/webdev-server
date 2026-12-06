import { randomUUID } from "node:crypto";
import model from "./model";
import courseModel from "../Courses/model";
import userModel from "../Users/model";

export default function EnrollmentsDao() {
  const findAllEnrollments = () => model.find().lean();
  const findEnrollmentsForUser = (userId: string) =>
    model.find({ user: userId }).lean();
  // Many to many: look up the enrollments, then load the courses (or users) they point to.
  const findCoursesForUser = async (userId: string) => {
    const enrollments = await model.find({ user: userId }).lean();
    const courseIds = enrollments.map((e) => e.course);
    return courseModel.find({ _id: { $in: courseIds } }).lean();
  };
  const findUsersForCourse = async (courseId: string) => {
    const enrollments = await model.find({ course: courseId }).lean();
    const userIds = enrollments.map((e) => e.user);
    return userModel.find({ _id: { $in: userIds } }).lean();
  };
  const findEnrollment = (userId: string, courseId: string) =>
    model.findOne({ user: userId, course: courseId }).lean();
  const enrollUserInCourse = async (userId: string, courseId: string) => {
    const existing = await findEnrollment(userId, courseId);
    if (existing) return existing;
    const created = await model.create({ _id: randomUUID(), user: userId, course: courseId });
    return created.toObject();
  };
  const unenrollUserFromCourse = async (userId: string, courseId: string) => {
    const result = await model.deleteOne({ user: userId, course: courseId });
    return result.deletedCount > 0;
  };
  return {
    findAllEnrollments,
    findEnrollmentsForUser,
    findCoursesForUser,
    findUsersForCourse,
    findEnrollment,
    enrollUserInCourse,
    unenrollUserFromCourse,
  };
}
