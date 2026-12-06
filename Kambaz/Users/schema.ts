import mongoose from "mongoose";

// Users collection. _id is a string so it matches the ids the client already uses.
const userSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    firstName: { type: String, default: "" },
    lastName: { type: String, default: "" },
    email: { type: String, default: "" },
    role: { type: String, default: "STUDENT" },
    loginId: { type: String, default: "" },
    section: { type: String, default: "" },
    lastActivity: { type: String, default: "" },
    totalActivity: { type: String, default: "" },
  },
  { collection: "users" },
);
export default userSchema;
