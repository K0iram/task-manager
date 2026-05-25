"use client";

import { AuthScreen } from "@/components/auth/auth-screen";
import { AppShell } from "@/components/layout/app-shell";
import { useTodosApp } from "@/hooks/use-todos-app";

export default function Home() {
  const app = useTodosApp();

  return app.session ? <AppShell app={app} /> : <AuthScreen app={app} />;
}
