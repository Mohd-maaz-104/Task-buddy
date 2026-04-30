export type TaskStatus = "todo" | "in_progress" | "completed";

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  created_at: string;
  updated_at: string;
}

export const STATUS_META: Record<TaskStatus, { label: string; code: string; tone: string; ring: string; }> = {
  todo: {
    label: "To Do",
    code: "PEND",
    tone: "text-muted-foreground",
    ring: "border-border",
  },
  in_progress: {
    label: "In Progress",
    code: "ACTV",
    tone: "text-primary",
    ring: "border-primary/60",
  },
  completed: {
    label: "Completed",
    code: "DONE",
    tone: "text-accent",
    ring: "border-accent/60",
  },
};
