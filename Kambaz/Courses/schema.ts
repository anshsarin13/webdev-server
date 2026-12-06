import mongoose from "mongoose";

// Courses collection.
const courseSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    name: { type: String, default: "New Course" },
    number: { type: String, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    department: { type: String, default: "" },
    credits: { type: Number, default: 3 },
    description: { type: String, default: "" },
    image: { type: String, default: "/images/reactjs.jpg" },
    term: { type: String, default: "" },
  },
  { collection: "courses" },
);
export default courseSchema;
