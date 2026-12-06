import mongoose from "mongoose";

// Lab 6 todos collection.
const todoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    completed: { type: Boolean, default: false },
  },
  { collection: "todos" },
);
export default todoSchema;
