import { ClipboardList } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { TodosApp } from "@/hooks/use-todos-app";

type AuthScreenProps = {
  app: TodosApp;
};

export function AuthScreen({ app }: AuthScreenProps) {
  return (
    <main className="grid min-h-screen bg-slate-950 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="relative hidden overflow-hidden px-10 py-12 text-white lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,#475569,transparent_34%),linear-gradient(135deg,#020617,#111827_55%,#0f172a)]" />
        <div className="relative flex h-full max-w-2xl flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold ring-1 ring-white/15">
              <ClipboardList className="h-4 w-4" />
              Function Todos
            </div>
            <h1 className="mt-10 max-w-xl text-5xl font-semibold tracking-tight">
              A focused workspace for private task management.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-slate-300">
              Sign in to manage your own task list, track completion, search notes, and keep
              implementation details attached to each todo.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              ["Private lists", "Per-user ownership"],
              ["Fast filters", "Active and done views"],
              ["Details", "Expandable notes"]
            ].map(([title, body]) => (
              <div key={title} className="rounded-xl bg-white/10 p-4 ring-1 ring-white/15">
                <p className="text-sm font-semibold">{title}</p>
                <p className="mt-1 text-xs leading-5 text-slate-300">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
        <Card className="w-full max-w-md p-6 shadow-xl shadow-slate-200/70">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
              {app.authMode === "login" ? "Sign in to your workspace" : "Create your workspace"}
            </h2>
          </div>

          <form className="grid gap-4" onSubmit={app.handleAuthSubmit}>
            {app.authMode === "register" ? (
              <>
                <Input
                  autoComplete="name"
                  onChange={(event) => app.setName(event.target.value)}
                  placeholder="Full name"
                  type="text"
                  value={app.name}
                />
                <Input
                  autoComplete="username"
                  onChange={(event) => app.setUsername(event.target.value)}
                  placeholder="Username"
                  type="text"
                  value={app.username}
                />
              </>
            ) : null}
            <Input
              autoComplete="email"
              onChange={(event) => app.setEmail(event.target.value)}
              placeholder="Email"
              type="email"
              value={app.email}
            />
            <Input
              autoComplete={app.authMode === "login" ? "current-password" : "new-password"}
              onChange={(event) => app.setPassword(event.target.value)}
              placeholder="Password"
              type="password"
              value={app.password}
            />
            <Button
              disabled={
                app.isSaving
                || !app.email.trim()
                || app.password.length < 8
                || (app.authMode === "register" && (!app.name.trim() || !app.username.trim()))
              }
              type="submit"
            >
              {app.isSaving ? "Working..." : app.authMode === "login" ? "Sign in" : "Create account"}
            </Button>
          </form>

          {app.error ? (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
              {app.error}
            </div>
          ) : null}

          <Button
            className="mt-4 w-full"
            onClick={() => {
              app.setError(null);
              app.setAuthMode(app.authMode === "login" ? "register" : "login");
            }}
            type="button"
            variant="secondary"
          >
            {app.authMode === "login" ? "Need an account?" : "Already have an account?"}
          </Button>
        </Card>
      </section>
    </main>
  );
}
