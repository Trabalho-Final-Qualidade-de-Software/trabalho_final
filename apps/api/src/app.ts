import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import type { Container } from "./container.js";
import { createErrorHandler, notFoundHandler } from "./http/middlewares/errorHandler.js";
import { authRoutes } from "./http/routes/authRoutes.js";
import { categoryRoutes } from "./http/routes/categoryRoutes.js";
import { dashboardRoutes } from "./http/routes/dashboardRoutes.js";
import { taskRoutes } from "./http/routes/taskRoutes.js";

export function createApp(container: Container): Express {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({ origin: container.env.CORS_ORIGIN, credentials: true }));
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  const { controllers, authenticate, loginRateLimiter } = container;
  app.use("/api/auth", authRoutes(controllers.auth, authenticate, loginRateLimiter));
  app.use("/api/categories", categoryRoutes(controllers.categories, authenticate));
  app.use("/api/tasks", taskRoutes(controllers.tasks, authenticate));
  app.use("/api/dashboard", dashboardRoutes(controllers.dashboard, authenticate));

  app.use(notFoundHandler);
  app.use(createErrorHandler(container.env.NODE_ENV === "test" ? { error: () => {} } : console));

  return app;
}
