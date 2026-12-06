import type { Express, Request, Response } from "express";
import mongoose from "mongoose";
import TodosDao from "./dao";

export default function Lab6(app: Express) {
  const dao = TodosDao();

  // Is the server connected to MongoDB? Always answers 200 with a status object.
  app.get("/lab6/status", (req: Request, res: Response) => {
    const connected = mongoose.connection.readyState === 1;
    const configured = Boolean(process.env.DATABASE_CONNECTION_STRING);
    const status: Record<string, unknown> = {
      server: "running",
      mongo: connected,
      database: connected ? "connected" : "not connected",
      name: connected ? mongoose.connection.name : null,
      connectionStringSet: configured,
    };
    // Only say something extra when there is a problem. The string itself is never shown.
    if (!configured) status.note = "DATABASE_CONNECTION_STRING is not set";
    res.json(status);
  });

  // Todos CRUD. ?completed=true gives only the finished ones.
  app.get("/lab6/todos", async (req: Request, res: Response) => {
    if (req.query.completed === "true") {
      res.json(await dao.findCompletedTodos());
      return;
    }
    res.json(await dao.findAllTodos());
  });
  app.get("/lab6/todos/:id", async (req: Request, res: Response) => {
    const todo = await dao.findTodoById(req.params.id as string);
    if (!todo) {
      res.sendStatus(404);
      return;
    }
    res.json(todo);
  });
  app.post("/lab6/todos", async (req: Request, res: Response) => {
    if (!req.body?.title) {
      res.status(400).json({ message: "title is required" });
      return;
    }
    res.json(await dao.createTodo(req.body));
  });
  app.put("/lab6/todos/:id", async (req: Request, res: Response) => {
    const updated = await dao.updateTodo(req.params.id as string, req.body);
    if (!updated) {
      res.status(404).json({ message: "Unable to update todo" });
      return;
    }
    res.json(updated);
  });
  app.delete("/lab6/todos/:id", async (req: Request, res: Response) => {
    const ok = await dao.deleteTodo(req.params.id as string);
    res.sendStatus(ok ? 200 : 404);
  });
}
