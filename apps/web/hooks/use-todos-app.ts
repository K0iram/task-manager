"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  ApiError,
  AuthSession,
  createFolder,
  createTodo,
  deleteFolder,
  deleteTodo,
  Folder,
  getFolders,
  getTodos,
  login,
  PageSize,
  register,
  Todo,
  TodoStatus,
  updateProfile,
  updateTodo
} from "@/lib/api";

const sessionStorageKey = "function-todos-session";

export type ActiveView = "dashboard" | "preferences";
export type AuthMode = "login" | "register";

export function useTodosApp() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>("dashboard");
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profileName, setProfileName] = useState("");
  const [profileUsername, setProfileUsername] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [folders, setFolders] = useState<Folder[]>([]);
  const [folderName, setFolderName] = useState("");
  const [isAddingFolder, setIsAddingFolder] = useState(false);
  const [selectedFolderId, setSelectedFolderId] = useState<number | null>(null);
  const [todoFolderId, setTodoFolderId] = useState<number | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TodoStatus>("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(10);
  const [totalCount, setTotalCount] = useState(0);
  const [allTasksCount, setAllTasksCount] = useState(0);
  const [allActiveCount, setAllActiveCount] = useState(0);
  const [allCompletedCount, setAllCompletedCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [expandedIds, setExpandedIds] = useState<number[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingDescription, setEditingDescription] = useState("");
  const [editingFolderId, setEditingFolderId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const savedSession = window.localStorage.getItem(sessionStorageKey);

    if (savedSession) {
      const parsedSession = JSON.parse(savedSession) as AuthSession;
      setSession(parsedSession);
      setProfileName(parsedSession.user.name ?? "");
      setProfileUsername(parsedSession.user.username ?? "");
      setProfileEmail(parsedSession.user.email ?? "");
    }
  }, []);

  async function loadFolders(activeSession = session) {
    if (!activeSession) {
      return;
    }

    try {
      setFolders(await getFolders(activeSession.token));
    } catch {
      setError("Could not load folders.");
    }
  }

  async function loadTodos(activeSession = session, requestedPage = page) {
    if (!activeSession) {
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const result = await getTodos(
        activeSession.token,
        status,
        search,
        selectedFolderId,
        requestedPage,
        pageSize
      );
      const items = Array.isArray(result) ? result : result.items;

      setTodos(items ?? []);
      setPage(Array.isArray(result) ? requestedPage : result.page);
      setTotalCount(Array.isArray(result) ? result.length : result.totalCount);
      setTotalPages(Array.isArray(result) ? 1 : result.totalPages);
    } catch (caughtError) {
      if (caughtError instanceof ApiError && caughtError.status === 401) {
        logout();
        setError("Your session expired. Please sign in again.");
      } else {
        setError("Could not load todos. Make sure the API is running on http://localhost:5000.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function loadWorkspaceMetrics(activeSession = session) {
    if (!activeSession) {
      return;
    }

    try {
      const [allResult, activeResult, completedResult] = await Promise.all([
        getTodos(activeSession.token, "all", "", null, 1, 10),
        getTodos(activeSession.token, "active", "", null, 1, 10),
        getTodos(activeSession.token, "completed", "", null, 1, 10)
      ]);

      setAllTasksCount(Array.isArray(allResult) ? allResult.length : allResult.totalCount);
      setAllActiveCount(Array.isArray(activeResult) ? activeResult.length : activeResult.totalCount);
      setAllCompletedCount(
        Array.isArray(completedResult) ? completedResult.length : completedResult.totalCount
      );
    } catch {
      setError("Could not load workspace metrics.");
    }
  }

  useEffect(() => {
    void loadTodos();
  }, [session, search, status, selectedFolderId, page, pageSize]);

  useEffect(() => {
    void loadFolders();
    void loadWorkspaceMetrics();
  }, [session]);

  async function handleAuthSubmit(event: FormEvent) {
    event.preventDefault();

    try {
      setIsSaving(true);
      setError(null);
      const nextSession =
        authMode === "login"
          ? await login(email, password)
          : await register(name, username, email, password);

      window.localStorage.setItem(sessionStorageKey, JSON.stringify(nextSession));
      setSession(nextSession);
      setProfileName(nextSession.user.name);
      setProfileUsername(nextSession.user.username);
      setProfileEmail(nextSession.user.email);
      setPassword("");
      setTodos([]);
      setPage(1);
      await loadFolders(nextSession);
      await loadTodos(nextSession);
      await loadWorkspaceMetrics(nextSession);
    } catch (caughtError) {
      if (caughtError instanceof ApiError && caughtError.status === 401) {
        setError("Email or password is incorrect.");
      } else if (caughtError instanceof ApiError && caughtError.status === 409) {
        setError("An account already exists for that email or username.");
      } else {
        setError("Could not sign in. Check your email and password.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!session) {
      return;
    }

    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      return;
    }

    try {
      setIsSaving(true);
      setError(null);
      const todo = await createTodo(session.token, trimmedTitle, description, todoFolderId);
      setTitle("");
      setDescription("");
      setExpandedIds((currentIds) => (todo.description ? [...currentIds, todo.id] : currentIds));
      setPage(1);
      await loadFolders(session);
      await loadTodos(session, 1);
      await loadWorkspaceMetrics(session);
    } catch {
      setError("Could not create todo.");
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleTodo(todo: Todo) {
    if (!session) {
      return;
    }

    const nextTodo = { ...todo, isComplete: !todo.isComplete };
    setTodos((currentTodos) =>
      currentTodos.map((currentTodo) => (currentTodo.id === todo.id ? nextTodo : currentTodo))
    );

    try {
      await updateTodo(session.token, todo.id, { isComplete: nextTodo.isComplete });
      await loadWorkspaceMetrics(session);
    } catch {
      setError("Could not update todo.");
      setTodos((currentTodos) =>
        currentTodos.map((currentTodo) => (currentTodo.id === todo.id ? todo : currentTodo))
      );
    }
  }

  async function removeTodo(id: number) {
    if (!session) {
      return;
    }

    const previousTodos = todos;
    setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== id));
    setTotalCount((currentTotalCount) => Math.max(currentTotalCount - 1, 0));
    setAllTasksCount((currentAllTasksCount) => Math.max(currentAllTasksCount - 1, 0));
    if (previousTodos.find((todo) => todo.id === id)?.isComplete) {
      setAllCompletedCount((currentCompletedCount) => Math.max(currentCompletedCount - 1, 0));
    } else {
      setAllActiveCount((currentActiveCount) => Math.max(currentActiveCount - 1, 0));
    }

    try {
      await deleteTodo(session.token, id);
      await loadFolders(session);
      await loadWorkspaceMetrics(session);
      if (todos.length === 1 && page > 1) {
        const previousPage = page - 1;
        setPage(previousPage);
        await loadTodos(session, previousPage);
      }
    } catch {
      setError("Could not delete todo.");
      setTodos(previousTodos);
      setTotalCount((currentTotalCount) => currentTotalCount + 1);
      setAllTasksCount((currentAllTasksCount) => currentAllTasksCount + 1);
      if (previousTodos.find((todo) => todo.id === id)?.isComplete) {
        setAllCompletedCount((currentCompletedCount) => currentCompletedCount + 1);
      } else {
        setAllActiveCount((currentActiveCount) => currentActiveCount + 1);
      }
    }
  }

  function startEditing(todo: Todo) {
    setEditingId(todo.id);
    setEditingTitle(todo.title);
    setEditingDescription(todo.description ?? "");
    setEditingFolderId(todo.folderId);
  }

  async function saveTodoDetails(todo: Todo) {
    if (!session) {
      return;
    }

    const trimmedTitle = editingTitle.trim();
    const trimmedDescription = editingDescription.trim();
    const nextDescription = trimmedDescription || null;

    if (!trimmedTitle) {
      return;
    }

    if (
      trimmedTitle === todo.title
      && nextDescription === todo.description
      && editingFolderId === todo.folderId
    ) {
      setEditingId(null);
      return;
    }

    const previousTodos = todos;
    setTodos((currentTodos) =>
      currentTodos.map((currentTodo) =>
        currentTodo.id === todo.id
          ? {
              ...currentTodo,
              title: trimmedTitle,
              description: nextDescription,
              folderId: editingFolderId
            }
          : currentTodo
      )
    );
    setEditingId(null);

    try {
      const updatedTodo = await updateTodo(session.token, todo.id, {
        title: trimmedTitle,
        description: nextDescription,
        folderId: editingFolderId ?? 0
      });
      setTodos((currentTodos) =>
        currentTodos.map((currentTodo) =>
          currentTodo.id === todo.id ? updatedTodo : currentTodo
        )
      );
      await loadFolders(session);
    } catch {
      setError("Could not update todo.");
      setTodos(previousTodos);
    }
  }

  async function handleCreateFolder(event: FormEvent) {
    event.preventDefault();

    if (!session || !folderName.trim()) {
      return;
    }

    try {
      setIsSaving(true);
      setError(null);
      const folder = await createFolder(session.token, folderName);
      setFolders((currentFolders) =>
        [...currentFolders, folder].sort((a, b) => a.name.localeCompare(b.name))
      );
      setSelectedFolderId(folder.id);
      setFolderName("");
      setIsAddingFolder(false);
      setPage(1);
      await loadWorkspaceMetrics(session);
    } catch {
      setError("Could not create folder. Folder names must be unique.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteFolder(folderId: number) {
    if (!session) {
      return;
    }

    try {
      setError(null);
      await deleteFolder(session.token, folderId);
      setFolders((currentFolders) => currentFolders.filter((folder) => folder.id !== folderId));
      if (selectedFolderId === folderId) {
        setSelectedFolderId(null);
        setPage(1);
      }
      await loadTodos(session, 1);
      await loadWorkspaceMetrics(session);
    } catch {
      setError("Could not delete folder.");
    }
  }

  async function handleProfileSubmit(event: FormEvent) {
    event.preventDefault();

    if (!session) {
      return;
    }

    try {
      setIsSaving(true);
      setError(null);
      const nextSession = await updateProfile(session.token, {
        name: profileName,
        username: profileUsername,
        email: profileEmail
      });

      window.localStorage.setItem(sessionStorageKey, JSON.stringify(nextSession));
      setSession(nextSession);
      setProfileName(nextSession.user.name);
      setProfileUsername(nextSession.user.username);
      setProfileEmail(nextSession.user.email);
    } catch (caughtError) {
      if (caughtError instanceof ApiError && caughtError.status === 409) {
        setError("That email or username is already in use.");
      } else {
        setError("Could not update your profile.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  function logout() {
    window.localStorage.removeItem(sessionStorageKey);
    setSession(null);
    setAuthMode("login");
    setActiveView("dashboard");
    setName("");
    setUsername("");
    setEmail("");
    setPassword("");
    setProfileName("");
    setProfileUsername("");
    setProfileEmail("");
    setFolders([]);
    setFolderName("");
    setIsAddingFolder(false);
    setSelectedFolderId(null);
    setTodoFolderId(null);
    setTodos([]);
    setTitle("");
    setDescription("");
    setSearch("");
    setStatus("all");
    setPage(1);
    setPageSize(10);
    setTotalCount(0);
    setAllTasksCount(0);
    setAllActiveCount(0);
    setAllCompletedCount(0);
    setTotalPages(1);
    setExpandedIds([]);
    setEditingId(null);
    setEditingTitle("");
    setEditingDescription("");
    setEditingFolderId(null);
    setError(null);
  }

  function toggleExpanded(id: number) {
    setExpandedIds((currentIds) =>
      currentIds.includes(id)
        ? currentIds.filter((currentId) => currentId !== id)
        : [...currentIds, id]
    );
  }

  const pageCompletedCount = todos.filter((todo) => todo.isComplete).length;
  const pageActiveCount = todos.length - pageCompletedCount;
  const statuses: TodoStatus[] = ["all", "active", "completed"];
  const pageSizes: PageSize[] = [10, 20, 30];
  const firstVisibleTodo = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastVisibleTodo = Math.min(page * pageSize, totalCount);
  const allCompletionRate =
    allTasksCount === 0 ? 0 : Math.round((allCompletedCount / allTasksCount) * 100);
  const pageCompletionRate =
    todos.length === 0 ? 0 : Math.round((pageCompletedCount / todos.length) * 100);
  const selectedFolder = folders.find((folder) => folder.id === selectedFolderId);

  return {
    activeView,
    allActiveCount,
    allCompletedCount,
    allCompletionRate,
    allTasksCount,
    authMode,
    description,
    editingDescription,
    editingFolderId,
    editingId,
    editingTitle,
    email,
    error,
    expandedIds,
    firstVisibleTodo,
    folderName,
    folders,
    handleAuthSubmit,
    handleCreateFolder,
    handleDeleteFolder,
    handleProfileSubmit,
    handleSubmit,
    isAddingFolder,
    isLoading,
    isSaving,
    lastVisibleTodo,
    logout,
    name,
    page,
    pageActiveCount,
    pageCompletedCount,
    pageCompletionRate,
    pageSize,
    pageSizes,
    password,
    profileEmail,
    profileName,
    profileUsername,
    removeTodo,
    saveTodoDetails,
    search,
    selectedFolder,
    selectedFolderId,
    session,
    setActiveView,
    setAuthMode,
    setDescription,
    setEditingDescription,
    setEditingFolderId,
    setEditingId,
    setEditingTitle,
    setEmail,
    setError,
    setFolderName,
    setIsAddingFolder,
    setName,
    setPage,
    setPageSize,
    setPassword,
    setProfileEmail,
    setProfileName,
    setProfileUsername,
    setSearch,
    setSelectedFolderId,
    setStatus,
    setTitle,
    setTodoFolderId,
    setUsername,
    startEditing,
    status,
    statuses,
    title,
    todoFolderId,
    todos,
    toggleExpanded,
    toggleTodo,
    totalCount,
    totalPages,
    username
  };
}

export type TodosApp = ReturnType<typeof useTodosApp>;
