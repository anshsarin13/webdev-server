import { randomUUID } from "node:crypto";
import model from "./model";
import type { Module } from "../Database";

export default function ModulesDao() {
  const findModulesForCourse = (courseId: string) =>
    model.find({ course: courseId }).lean();
  const findModuleById = (moduleId: string) => model.findById(moduleId).lean();
  const createModule = async (module: Partial<Module>) => {
    const created = await model.create({ ...module, _id: randomUUID() });
    return created.toObject();
  };
  const updateModule = (moduleId: string, updates: Partial<Module>) => {
    const { _id, ...rest } = updates as Partial<Module> & { _id?: string };
    return model.findByIdAndUpdate(moduleId, { $set: rest }, { new: true }).lean();
  };
  const deleteModule = async (moduleId: string) => {
    const result = await model.deleteOne({ _id: moduleId });
    return result.deletedCount > 0;
  };
  return { findModulesForCourse, findModuleById, createModule, updateModule, deleteModule };
}
