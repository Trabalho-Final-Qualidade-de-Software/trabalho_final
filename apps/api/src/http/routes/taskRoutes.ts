import { Router, type RequestHandler } from "express";
import type { TaskController } from "../controllers/TaskController.js";

export function taskRoutes(controller: TaskController, authenticate: RequestHandler): Router {
  const router = Router();
  router.use(authenticate);
  router.get("/", controller.list);
  router.post("/", controller.create);
  router.get("/:id", controller.show);
  router.patch("/:id", controller.update);
  router.delete("/:id", controller.remove);
  return router;
}
