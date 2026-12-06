import { randomUUID } from "node:crypto";
import model from "./model";
import moduleModel from "../Modules/model";
import assignmentModel from "../Assignments/model";
import enrollmentModel from "../Enrollments/model";
import type { Course } from "../Database";

export default function CoursesDao() {
  const findAllCourses = () => model.find().lean();
  const findCourseById = (courseId: string) => model.findById(courseId).lean();
  const createCourse = async (course: Partial<Course>) => {
    const created = await model.create({ ...course, _id: randomUUID() });
    return created.toObject();
  };
  const updateCourse = (courseId: string, updates: Partial<Course>) => {
    const { _id, ...rest } = updates as Partial<Course> & { _id?: string };
    return model.findByIdAndUpdate(courseId, { $set: rest }, { new: true }).lean();
  };
  // Deleting a course also removes what hangs off it.
  const deleteCourse = async (courseId: string) => {
    const result = await model.deleteOne({ _id: courseId });
    await moduleModel.deleteMany({ course: courseId });
    await assignmentModel.deleteMany({ course: courseId });
    await enrollmentModel.deleteMany({ course: courseId });
    return result.deletedCount > 0;
  };
  return { findAllCourses, findCourseById, createCourse, updateCourse, deleteCourse };
}
