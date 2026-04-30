import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const signUpSchema = z.object({
  email: z.string().trim().email({ message: "Invalid email address" }).max(255),
  password: z.string().min(8, { message: "Password must be at least 8 characters" }).max(72),
});

const signInSchema = z.object({
  email: z.string().trim().email({ message: "Invalid email address" }).max(255),
  password: z.string().min(1, { message: "Password is required" }).max(72),
});

const Auth = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) navigate("/", { replace: true });
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (mode === "signup") {
        const parsed = signUpSchema.safeParse({ email, password });
        if (!parsed.success) {
          toast.error(parsed.error.issues[0].message);
          return;
        }
        const { error } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: { emailRedirectTo: `${window.location.origin}/` },
        });
        if (error) {
          if (error.message.toLowerCase().includes("already")) {
            toast.error("Email already registered. Try signing in.");
          } else {
            toast.error(error.message);
          }
          return;
        }
        toast.success("Account created. Welcome aboard.");
      } else {
        const parsed = signInSchema.safeParse({ email, password });
        if (!parsed.success) {
          toast.error(parsed.error.issues[0].message);
          return;
        }
        const { error } = await supabase.auth.signInWithPassword({
          email: parsed.data.email,
          password: parsed.data.password,
        });
        if (error) {
          toast.error("Invalid email or password");
          return;
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleOAuth = async (provider: "google" | "apple") => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) {
        toast.error(error.message ?? `Could not sign in with ${provider}`);
        return;
      }
    } catch (err) {
      toast.error(`Could not sign in with ${provider}`);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-fade-in-up">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-3 justify-center mb-10">
          <div className="size-10 rounded-2xl pillow-primary flex items-center justify-center">
            <span className="font-mono font-bold text-primary-foreground text-sm relative z-[1]">⌘</span>
          </div>
          <div className="font-mono text-sm tracking-[0.2em] uppercase text-muted-foreground">
            Sys_Ctrl <span className="text-primary">//</span> v2.0
          </div>
        </Link>

        <div className="glass-panel rounded-[2.5rem] p-8 sm:p-10">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold tracking-tight mb-2">
              {mode === "signin" ? "Authenticate" : "Initialize Account"}
            </h1>
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              {mode === "signin" ? "[ ENTER CREDENTIALS ]" : "[ NEW OPERATOR REGISTRATION ]"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground pl-2">
                Email
              </label>
              <Input
                type="email"
                placeholder="operator@station.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                maxLength={255}
              />
            </div>

            <div className="space-y-2">
              <label className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground pl-2">
                Password {mode === "signup" && <span className="text-muted-foreground/60 normal-case">(min 8 chars)</span>}
              </label>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={mode === "signup" ? 8 : 1}
                maxLength={72}
              />
            </div>

            <Button type="submit" size="lg" className="w-full mt-6" disabled={submitting}>
              {submitting ? "Processing…" : mode === "signin" ? "Engage Session" : "Create Account"}
            </Button>
          </form>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex-1 h-px bg-border" />
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">or</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <div className="mt-6 space-y-3">
            <Button type="button" variant="outline" size="lg" className="w-full" onClick={() => handleOAuth("google")}>
              Continue with Google
            </Button>
            <Button type="button" variant="outline" size="lg" className="w-full" onClick={() => handleOAuth("apple")}>
              Continue with Apple
            </Button>
          </div>

          <div className="mt-8 pt-6 border-t border-border text-center">
            <button
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
              className="font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
            >
              {mode === "signin" ? "→ Need an account? Register" : "→ Have an account? Sign In"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
