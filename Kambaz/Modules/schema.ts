import mongoose from "mongoose";

// Modules collection. "course" is the _id of the course the module belongs to.
const moduleSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    name: { type: String, default: "New Module" },
    description: { type: String, default: "" },
    course: { type: String, ref: "CourseModel", required: true },
    lessons: [
      {
        _id: String,
        name: String,
        description: String,
        module: String,
      },
    ],
  },
  { collection: "modules" },
);
export default moduleSchema;
