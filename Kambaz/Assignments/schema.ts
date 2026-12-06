import mongoose from "mongoose";

// Assignments collection. "course" is the _id of the course it belongs to.
const assignmentSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    title: { type: String, default: "New Assignment" },
    course: { type: String, ref: "CourseModel", required: true },
    description: { type: String, default: "" },
    points: { type: Number, default: 100 },
    due: { type: String, default: "" },
    available: { type: String, default: "" },
    until: { type: String, default: "" },
  },
  { collection: "assignments" },
);
export default assignmentSchema;
