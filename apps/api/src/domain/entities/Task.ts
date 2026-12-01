import { priorityWeight, type Priority } from "../value-objects/Priority.js";
import type { TaskStatus } from "../value-objects/TaskStatus.js";

export interface TaskProps {
  id: number;
  userId: number;
  categoryId: number | null;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskDetails {
  title?: string;
  description?: string;
  priority?: Priority;
  dueDate?: string | null;
  categoryId?: number | null;
}

export interface TaskDTO {
  id: number;
  categoryId: number | null;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  overdue: boolean;
}

export class Task {
  private props: TaskProps;

  constructor(props: TaskProps) {
    this.props = { ...props };
  }

  get id(): number {
    return this.props.id;
  }

  get userId(): number {
    return this.props.userId;
  }

  get categoryId(): number | null {
    return this.props.categoryId;
  }

  get title(): string {
    return this.props.title;
  }

  get priority(): Priority {
    return this.props.priority;
  }

  get status(): TaskStatus {
    return this.props.status;
  }

  get dueDate(): string | null {
    return this.props.dueDate;
  }

  get createdAt(): string {
    return this.props.createdAt;
  }

  get isDone(): boolean {
    return this.props.status === "done";
  }

  isOverdue(today: string): boolean {
    return !this.isDone && this.props.dueDate !== null && this.props.dueDate < today;
  }

  isDueWithin(today: string, lastDay: string): boolean {
    return (
      !this.isDone &&
      this.props.dueDate !== null &&
      this.props.dueDate >= today &&
      this.props.dueDate <= lastDay
    );
  }

  complete(now: Date): void {
    if (this.isDone) return;
    this.props.status = "done";
    this.props.completedAt = now.toISOString();
    this.touch(now);
  }

  reopen(now: Date): void {
    if (!this.isDone) return;
    this.props.status = "pending";
    this.props.completedAt = null;
    this.touch(now);
  }

  changeDetails(details: TaskDetails, now: Date): void {
    if (details.title !== undefined) this.props.title = details.title;
    if (details.description !== undefined) this.props.description = details.description;
    if (details.priority !== undefined) this.props.priority = details.priority;
    if (details.dueDate !== undefined) this.props.dueDate = details.dueDate;
    if (details.categoryId !== undefined) this.props.categoryId = details.categoryId;
    this.touch(now);
  }

  snapshot(): Readonly<TaskProps> {
    return { ...this.props };
  }

  toDTO(today: string): TaskDTO {
    const { userId: _userId, ...rest } = this.props;
    return { ...rest, overdue: this.isOverdue(today) };
  }

  static compare(a: Task, b: Task): number {
    if (a.isDone !== b.isDone) return a.isDone ? 1 : -1;
    if (a.dueDate !== b.dueDate) {
      if (a.dueDate === null) return 1;
      if (b.dueDate === null) return -1;
      return a.dueDate < b.dueDate ? -1 : 1;
    }
    const byPriority = priorityWeight(b.priority) - priorityWeight(a.priority);
    if (byPriority !== 0) return byPriority;
    return a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : b.id - a.id;
  }

  private touch(now: Date): void {
    this.props.updatedAt = now.toISOString();
  }
}
