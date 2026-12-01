import type { DashboardSummary } from "../types/api";
import type { HttpClient } from "./HttpClient";

export class DashboardApi {
  constructor(private readonly http: HttpClient) {}

  async summary(): Promise<DashboardSummary> {
    return (await this.http.get<{ summary: DashboardSummary }>("/dashboard/summary")).summary;
  }
}
