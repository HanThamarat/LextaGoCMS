import { EntitySchema } from "typeorm";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  WORK_COLORS,
  WORK_PROJECT_STATUSES,
  type WorkProject,
  type WorkTask,
} from "../../../domain/work/Work";

export const WorkProjectSchema = new EntitySchema<WorkProject>({
  name: "WorkProject",
  tableName: "work_projects",
  columns: {
    id: { type: "uuid", primary: true, generated: "uuid" },
    key: { type: "varchar", length: 6, unique: true },
    name: { type: "varchar", length: 80 },
    description: { type: "text", nullable: true },
    color: { type: "enum", enum: WORK_COLORS, enumName: "work_color", default: "indigo" },
    status: { type: "enum", enum: WORK_PROJECT_STATUSES, enumName: "work_project_status", default: "active" },
    leadId: { name: "lead_id", type: "uuid", nullable: true },
    startDate: { name: "start_date", type: "date", nullable: true },
    dueDate: { name: "due_date", type: "date", nullable: true },
    taskSeq: { name: "task_seq", type: "integer", default: 0 },
    createdAt: { name: "created_at", type: "timestamptz", createDate: true },
    updatedAt: { name: "updated_at", type: "timestamptz", updateDate: true },
  },
});

export const WorkTaskSchema = new EntitySchema<WorkTask>({
  name: "WorkTask",
  tableName: "work_tasks",
  columns: {
    id: { type: "uuid", primary: true, generated: "uuid" },
    projectId: { name: "project_id", type: "uuid" },
    number: { type: "integer" },
    title: { type: "varchar", length: 160 },
    description: { type: "jsonb", nullable: true },
    status: { type: "enum", enum: TASK_STATUSES, enumName: "work_task_status", default: "todo" },
    priority: { type: "enum", enum: TASK_PRIORITIES, enumName: "work_task_priority", default: "medium" },
    position: { type: "integer", default: 0 },
    assigneeId: { name: "assignee_id", type: "uuid", nullable: true },
    createdById: { name: "created_by_id", type: "uuid", nullable: true },
    color: { type: "enum", enum: WORK_COLORS, enumName: "work_color", nullable: true },
    labels: { type: "text", array: true, default: () => "'{}'" },
    startDate: { name: "start_date", type: "date", nullable: true },
    dueDate: { name: "due_date", type: "date", nullable: true },
    createdAt: { name: "created_at", type: "timestamptz", createDate: true },
    updatedAt: { name: "updated_at", type: "timestamptz", updateDate: true },
  },
  indices: [
    { name: "IDX_work_tasks_project_status_position", columns: ["projectId", "status", "position"] },
    { name: "IDX_work_tasks_due_date", columns: ["dueDate"] },
    { name: "IDX_work_tasks_assignee", columns: ["assigneeId"] },
  ],
});
