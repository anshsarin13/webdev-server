import type { Express, Request, Response } from "express";
import ModulesDao from "./dao";

export default function ModuleRoutes(app: Express) {
  const dao = ModulesDao();
  const findModuleById = async (req: Request, res: Response) => {
    const module = await dao.findModuleById(req.params.moduleId as string);
    if (!module) {
      res.sendStatus(404);
      return;
    }
    res.json(module);
  };
  const updateModule = async (req: Request, res: Response) => {
    const moduleId = req.params.moduleId as string;
    const updated = await dao.updateModule(moduleId, req.body);
    if (!updated) {
      res.status(404).json({ message: `Unable to update module ${moduleId}` });
      return;
    }
    res.json(updated);
  };
  const deleteModule = async (req: Request, res: Response) => {
    const moduleId = req.params.moduleId as string;
    if (!(await dao.deleteModule(moduleId))) {
      res.status(404).json({ message: `Unable to delete module ${moduleId}` });
      return;
    }
    res.sendStatus(200);
  };
  app.get("/api/modules/:moduleId", findModuleById);
  app.put("/api/modules/:moduleId", updateModule);
  app.delete("/api/modules/:moduleId", deleteModule);
}
