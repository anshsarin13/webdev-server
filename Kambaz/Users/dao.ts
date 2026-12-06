import { randomUUID } from "node:crypto";
import model from "./model";
import enrollmentModel from "../Enrollments/model";
import type { User } from "../Database";

// All DAO functions talk to MongoDB, so they return promises.
export default function UsersDao() {
  const findAllUsers = () => model.find().lean();
  const findUserById = (userId: string) => model.findById(userId).lean();
  const findUserByUsername = (username: string) =>
    model.findOne({ username }).lean();
  const findUserByCredentials = (username: string, password: string) =>
    model.findOne({ username, password }).lean();
  const findUsersByRole = (role: string) => model.find({ role }).lean();
  // Find users whose first or last name has the text in it (case insensitive).
  const findUsersByPartialName = (partialName: string) => {
    const safe = partialName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(safe, "i");
    return model
      .find({ $or: [{ firstName: { $regex: regex } }, { lastName: { $regex: regex } }] })
      .lean();
  };
  const createUser = async (user: Partial<User>) => {
    const created = await model.create({ ...user, _id: randomUUID() });
    return created.toObject();
  };
  const updateUser = async (userId: string, updates: Partial<User>) => {
    const { _id, ...rest } = updates as Partial<User> & { _id?: string };
    return model.findByIdAndUpdate(userId, { $set: rest }, { new: true }).lean();
  };
  const deleteUser = async (userId: string) => {
    const result = await model.deleteOne({ _id: userId });
    await enrollmentModel.deleteMany({ user: userId });
    return result.deletedCount > 0;
  };
  return {
    findAllUsers,
    findUserById,
    findUserByUsername,
    findUserByCredentials,
    findUsersByRole,
    findUsersByPartialName,
    createUser,
    updateUser,
    deleteUser,
  };
}
