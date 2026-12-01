import { AuthApi } from "./AuthApi";
import { CategoryApi } from "./CategoryApi";
import { DashboardApi } from "./DashboardApi";
import { HttpClient } from "./HttpClient";
import { TaskApi } from "./TaskApi";

export const http = new HttpClient();

export const api = {
  auth: new AuthApi(http),
  tasks: new TaskApi(http),
  categories: new CategoryApi(http),
  dashboard: new DashboardApi(http),
};

export { ApiError, errorMessage } from "./HttpClient";
