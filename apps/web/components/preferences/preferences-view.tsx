import { FolderClosed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { TodosApp } from "@/hooks/use-todos-app";

type PreferencesViewProps = {
  app: TodosApp;
};

export function PreferencesView({ app }: PreferencesViewProps) {
  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-4xl gap-6">
        <Card className="p-6">
          <div className="border-b border-slate-200 pb-5">
            <h2 className="text-base font-semibold text-slate-950">Profile</h2>
            <p className="mt-1 text-sm text-slate-500">
              Update the profile information used throughout the app.
            </p>
          </div>
          <form className="mt-6 grid gap-4" onSubmit={app.handleProfileSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                onChange={(event) => app.setProfileName(event.target.value)}
                placeholder="Full name"
                type="text"
                value={app.profileName}
              />
              <Input
                onChange={(event) => app.setProfileUsername(event.target.value)}
                placeholder="Username"
                type="text"
                value={app.profileUsername}
              />
            </div>
            <Input
              onChange={(event) => app.setProfileEmail(event.target.value)}
              placeholder="Email"
              type="email"
              value={app.profileEmail}
            />
            {app.error ? (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                {app.error}
              </div>
            ) : null}
            <div className="flex justify-end">
              <Button
                disabled={
                  app.isSaving
                  || !app.profileName.trim()
                  || !app.profileUsername.trim()
                  || !app.profileEmail.trim()
                }
                type="submit"
              >
                {app.isSaving ? "Saving..." : "Save profile"}
              </Button>
            </div>
          </form>
        </Card>

        <Card className="p-6">
          <div className="border-b border-slate-200 pb-5">
            <h2 className="text-base font-semibold text-slate-950">Folder management</h2>
            <p className="mt-1 text-sm text-slate-500">
              Add folders from the sidebar. You can remove existing folders here; their todos will
              remain unfiled.
            </p>
          </div>
          <ul className="mt-5 divide-y divide-slate-200">
            {app.folders.map((folder) => (
              <li className="flex items-center justify-between py-3" key={folder.id}>
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                    <FolderClosed className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{folder.name}</p>
                    <p className="text-xs text-slate-500">{folder.todoCount} todos</p>
                  </div>
                </div>
                <Button onClick={() => void app.handleDeleteFolder(folder.id)} type="button" variant="danger">
                  Delete
                </Button>
              </li>
            ))}
            {app.folders.length === 0 ? (
              <li className="py-6 text-center text-sm text-slate-500">
                No folders yet. Use the plus button next to Folders in the sidebar.
              </li>
            ) : null}
          </ul>
        </Card>
      </div>
    </div>
  );
}
