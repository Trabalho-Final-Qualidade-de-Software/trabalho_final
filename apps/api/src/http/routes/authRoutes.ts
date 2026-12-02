import { Router, type RequestHandler } from "express";
import type { AuthController } from "../controllers/AuthController.js";

export function authRoutes(
  controller: AuthController,
  authenticate: RequestHandler,
  loginRateLimiter: RequestHandler,
): Router {
  const router = Router();
  router.post("/register", controller.register);
  router.post("/login", loginRateLimiter, controller.login);
  router.post("/logout", controller.logout);
  router.get("/me", authenticate, controller.me);
  return router;
}
