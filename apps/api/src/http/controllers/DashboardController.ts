import type { Request, Response } from "express";
import type { DashboardService } from "../../application/services/DashboardService.js";
import { currentUserId } from "../session.js";

export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  summary = (req: Request, res: Response): void => {
    res.json({ summary: this.dashboard.summary(currentUserId(req)) });
  };
}
