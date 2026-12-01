import { Router, type RequestHandler } from "express";
import type { DashboardController } from "../controllers/DashboardController.js";

export function dashboardRoutes(controller: DashboardController, authenticate: RequestHandler): Router {
  const router = Router();
  router.get("/summary", authenticate, controller.summary);
  return router;
}
