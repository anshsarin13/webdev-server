import mongoose from "mongoose";
import courses from "./courses.json";
import modules from "./modules.json";
import assignments from "./assignments.json";
import users from "./users.json";
import enrollments from "./enrollments.json";
import courseModel from "../Courses/model";
import moduleModel from "../Modules/model";
import assignmentModel from "../Assignments/model";
import userModel from "../Users/model";
import enrollmentModel from "../Enrollments/model";

// Types used by the DAOs and routes.
export type Course = (typeof courses)[number];
export type Module = {
  _id: string;
  name: string;
  description: string;
  course: string;
  lessons?: { _id: string; name: string; description: string; module: string }[];
};
export type Assignment = {
  _id: string;
  title: string;
  course: string;
  description: string;
  points: number;
  due: string;
  available: string;
  until?: string;
};
export type User = (typeof users)[number];
export type Enrollment = (typeof enrollments)[number];

// Connect to MongoDB (local or Atlas). The string comes from the env var, never from code.
export async function connectDatabase() {
  const url = process.env.DATABASE_CONNECTION_STRING;
  if (!url) {
    console.error("DATABASE_CONNECTION_STRING is not set. Add it to your .env file.");
    return false;
  }
  try {
    await mongoose.connect(url);
    console.log(`Connected to MongoDB (${mongoose.connection.name})`);
    return true;
  } catch (error) {
    console.error("Could not connect to MongoDB:", error);
    return false;
  }
}

// Fill an empty collection with the starter data so a new database is not blank.
// Collections that already have data are left alone.
export async function seedDatabase() {
  const seeds: [mongoose.Model<any>, unknown[]][] = [
    [userModel, users],
    [courseModel, courses],
    [moduleModel, modules],
    [assignmentModel, assignments],
    [enrollmentModel, enrollments],
  ];
  for (const [model, rows] of seeds) {
    // A seed problem is logged, but it must never crash the server.
    try {
      if ((await model.countDocuments()) === 0) {
        await model.insertMany(rows, { ordered: false });
        console.log(`Seeded ${model.collection.name} with ${rows.length} documents`);
      }
    } catch (error) {
      const e = error as { code?: number; message?: string };
      console.error(`Seeding ${model.collection.name} failed (code ${e.code}): ${e.message}`);
    }
  }
}
