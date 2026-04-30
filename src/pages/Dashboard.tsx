import { useEffect, useMemo, useState } from "react";
import { Plus, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Task, TaskStatus, STATUS_META } from "@/types/task";
import { TaskRow } from "@/components/TaskRow";
import { TaskFormDialog } from "@/components/TaskFormDialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

type Filter = "all" | TaskStatus;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "todo", label: "To Do" },
  { id: "in_progress", label: "Active" },
  { id: "completed", label: "Done" },
];

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);

  const fetchTasks = async () => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to load tasks");
      return;
    }
    setTasks((data ?? []) as Task[]);
  };

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    fetchTasks().finally(() => setLoading(false));
  }, [user]);

  const filtered = useMemo(() => {
    if (filter === "all") return tasks;
    return tasks.filter((t) => t.status === filter);
  }, [tasks, filter]);

  const handleCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleEdit = (task: Task) => {
    setEditing(task);
    setFormOpen(true);
  };

  const handleSubmit = async (data: { title: string; description: string | null; status: TaskStatus }) => {
    if (!user) return;

    if (editing) {
      const { error } = await supabase.from("tasks").update(data).eq("id", editing.id);
      if (error) throw error;
      toast.success("Task updated");
    } else {
      const { error } = await supabase.from("tasks").insert({ ...data, user_id: user.id });
      if (error) throw error;
      toast.success("Task created");
    }
    await fetchTasks();
  };

  const handleCycleStatus = async (task: Task) => {
    const order: TaskStatus[] = ["todo", "in_progress", "completed"];
    const next = order[(order.indexOf(task.status) + 1) % order.length];
    const { error } = await supabase.from("tasks").update({ status: next }).eq("id", task.id);
    if (error) {
      toast.error("Failed to update status");
      return;
    }
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: next } : t)));
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    const { error } = await supabase.from("tasks").delete().eq("id", deleting.id);
    if (error) {
      toast.error("Failed to delete task");
      return;
    }
    setTasks((prev) => prev.filter((t) => t.id !== deleting.id));
    toast.success("Task deleted");
    setDeleting(null);
  };

  return (
    <div className="min-h-screen">
      <div className="container py-10 max-w-3xl">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
          <Button variant="ghost" size="icon" onClick={signOut} aria-label="Sign out">
            <LogOut className="size-5" />
          </Button>
        </header>

        {/* Filter + Add */}
        <section className="flex items-center gap-3 mb-6">
          <div className="flex-1 flex gap-1 p-1 rounded-full glass-inset overflow-x-auto">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ease-spring ${
                    active ? "pillow-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span className="relative z-[1]">{f.label}</span>
                </button>
              );
            })}
          </div>
          <Button size="default" onClick={handleCreate} className="shrink-0">
            <Plus className="size-5" />
            New
          </Button>
        </section>

        {/* Task list */}
        <section className="glass-panel rounded-[2rem] overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-sm text-muted-foreground">Loading…</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-base font-semibold mb-1">
                {filter === "all" ? "No tasks yet" : `No ${STATUS_META[filter as TaskStatus]?.label.toLowerCase() ?? ""} tasks`}
              </div>
              <p className="text-sm text-muted-foreground mb-5">Create your first task to get started.</p>
              <Button onClick={handleCreate}>
                <Plus className="size-5" /> Create Task
              </Button>
            </div>
          ) : (
            <div>
              {filtered.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onEdit={handleEdit}
                  onDelete={(t) => setDeleting(t)}
                  onCycleStatus={handleCycleStatus}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <TaskFormDialog open={formOpen} onOpenChange={setFormOpen} task={editing} onSubmit={handleSubmit} />

      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent className="glass-panel rounded-[2rem] border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl">Delete this task?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              "{deleting?.title}" will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="rounded-full bg-gradient-to-b from-[hsl(0_90%_72%)] to-[hsl(0_90%_55%)] text-destructive-foreground hover:brightness-110"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Dashboard;
