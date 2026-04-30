import { useEffect, useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Task, TaskStatus, STATUS_META } from "@/types/task";
import { toast } from "sonner";

const schema = z.object({
  title: z.string().trim().nonempty({ message: "Title is required" }).max(120),
  description: z.string().trim().max(2000).optional(),
  status: z.enum(["todo", "in_progress", "completed"]),
});

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: Task | null;
  onSubmit: (data: { title: string; description: string | null; status: TaskStatus }) => Promise<void>;
}

export const TaskFormDialog = ({ open, onOpenChange, task, onSubmit }: Props) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("todo");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setTitle(task?.title ?? "");
      setDescription(task?.description ?? "");
      setStatus(task?.status ?? "todo");
    }
  }, [open, task]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ title, description: description || undefined, status });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        status: parsed.data.status,
      });
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save task");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-panel rounded-[2.5rem] sm:max-w-lg p-0 overflow-hidden border-border">
        <div className="p-8">
          <DialogHeader className="mb-6">
            <div className="font-mono text-[10px] uppercase tracking-widest text-primary mb-2">
              [ {task ? "EDIT_RECORD" : "INIT_NEW_RECORD"} ]
            </div>
            <DialogTitle className="text-2xl font-bold tracking-tight">
              {task ? "Edit Task" : "Create Task"}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {task ? "Update parameters for this entry." : "Define a new task to track."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground pl-2">
                Title <span className="text-destructive">*</span>
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs doing?"
                maxLength={120}
                autoFocus
                required
              />
            </div>

            <div className="space-y-2">
              <label className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground pl-2">
                Description
              </label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add details, parameters, context…"
                maxLength={2000}
              />
            </div>

            <div className="space-y-2">
              <label className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground pl-2">
                Status
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(STATUS_META) as TaskStatus[]).map((s) => {
                  const meta = STATUS_META[s];
                  const active = status === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatus(s)}
                      className={`relative h-14 rounded-2xl font-mono text-xs uppercase tracking-widest transition-all duration-300 ease-spring active:scale-95 ${
                        active
                          ? "pillow-primary text-primary-foreground"
                          : "pillow text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span className="relative z-[1]">{meta.code}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="secondary"
                size="lg"
                className="flex-1"
                onClick={() => onOpenChange(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button type="submit" size="lg" className="flex-1" disabled={submitting}>
                {submitting ? "Saving…" : task ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};
