import mongoose from "mongoose";

// Enrollments collection: one row per (user, course) pair.
const enrollmentSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    user: { type: String, ref: "UserModel", required: true },
    course: { type: String, ref: "CourseModel", required: true },
  },
  { collection: "enrollments" },
);
export default enrollmentSchema;
