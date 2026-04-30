import { Task, STATUS_META } from "@/types/task";
import { Pencil, Trash2 } from "lucide-react";

interface Props {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onCycleStatus: (task: Task) => void;
}

const formatDate = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: "short", day: "2-digit" }) +
    " · " + d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
};

export const TaskRow = ({ task, onEdit, onDelete, onCycleStatus }: Props) => {
  const meta = STATUS_META[task.status];
  const isDone = task.status === "completed";

  return (
    <div className="data-grid-row group flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-border last:border-b-0">
      {/* Status indicator */}
      <button
        onClick={() => onCycleStatus(task)}
        className={`size-8 rounded-full border-2 ${meta.ring} flex items-center justify-center transition-all duration-300 ease-spring active:scale-90 hover:scale-105 shrink-0 ${
          isDone ? "bg-accent/20" : "bg-surface-raised/40"
        }`}
        aria-label={`Cycle status, currently ${meta.label}`}
      >
        <div className={`signal-dot ${
          task.status === "in_progress" ? "text-primary bg-primary animate-pulse-glow" :
          task.status === "completed" ? "text-accent bg-accent" :
          "text-muted-foreground bg-muted-foreground"
        }`} />
      </button>

      {/* Title + description */}
      <div className="min-w-0 flex-1">
        <div className={`text-sm font-semibold tracking-tight truncate ${
          isDone ? "text-muted-foreground line-through decoration-muted-foreground/40" : "text-foreground"
        }`}>
          {task.title}
        </div>
        {task.description && (
          <div className="text-xs text-muted-foreground truncate mt-0.5">
            {task.description}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity shrink-0">
        <button
          onClick={() => onEdit(task)}
          className="size-10 rounded-xl flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-surface-raised transition-colors"
          aria-label="Edit task"
        >
          <Pencil className="size-4" />
        </button>
        <button
          onClick={() => onDelete(task)}
          className="size-10 rounded-xl flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-surface-raised transition-colors"
          aria-label="Delete task"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
    </div>
  );
};
