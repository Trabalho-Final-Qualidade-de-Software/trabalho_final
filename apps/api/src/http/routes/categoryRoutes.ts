import { Router, type RequestHandler } from "express";
import type { CategoryController } from "../controllers/CategoryController.js";

export function categoryRoutes(controller: CategoryController, authenticate: RequestHandler): Router {
  const router = Router();
  router.use(authenticate);
  router.get("/", controller.list);
  router.post("/", controller.create);
  router.patch("/:id", controller.update);
  router.delete("/:id", controller.remove);
  return router;
}
