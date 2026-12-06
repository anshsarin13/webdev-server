import { randomUUID } from "node:crypto";
import model from "./model";
import type { Assignment } from "../Database";

export default function AssignmentsDao() {
  const findAssignmentsForCourse = (courseId: string) =>
    model.find({ course: courseId }).lean();
  const findAssignmentById = (assignmentId: string) =>
    model.findById(assignmentId).lean();
  const createAssignment = async (assignment: Partial<Assignment>) => {
    const created = await model.create({ ...assignment, _id: randomUUID() });
    return created.toObject();
  };
  const updateAssignment = (assignmentId: string, updates: Partial<Assignment>) => {
    const { _id, ...rest } = updates as Partial<Assignment> & { _id?: string };
    return model
      .findByIdAndUpdate(assignmentId, { $set: rest }, { new: true })
      .lean();
  };
  const deleteAssignment = async (assignmentId: string) => {
    const result = await model.deleteOne({ _id: assignmentId });
    return result.deletedCount > 0;
  };
  return {
    findAssignmentsForCourse,
    findAssignmentById,
    createAssignment,
    updateAssignment,
    deleteAssignment,
  };
}
