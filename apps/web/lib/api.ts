export type Todo = {
  id: number;
  title: string;
  description: string | null;
  folderId: number | null;
  isComplete: boolean;
  createdAt: string;
  updatedAt: string | null;
};

export type PagedResult<T> = {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

export type User = {
  id: number;
  name: string;
  username: string;
  email: string;
};

export type AuthSession = {
  token: string;
  user: User;
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export class ApiError extends Error {
  constructor(public status: number) {
    super(`API request failed with ${status}`);
  }
}

async function request<T>(path: string, options?: RequestInit, token?: string | null): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers
    }
  });

  if (!response.ok) {
    throw new ApiError(response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export type TodoStatus = "all" | "active" | "completed";
export type PageSize = 10 | 20 | 30;

export type Folder = {
  id: number;
  name: string;
  todoCount: number;
  createdAt: string;
};

export function register(name: string, username: string, email: string, password: string) {
  return request<AuthSession>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, username, email, password })
  });
}

export function login(email: string, password: string) {
  return request<AuthSession>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export function updateProfile(token: string, user: Pick<User, "name" | "username" | "email">) {
  return request<AuthSession>("/api/auth/me", {
    method: "PUT",
    body: JSON.stringify(user)
  }, token);
}

export function getFolders(token: string) {
  return request<Folder[]>("/api/folders", undefined, token);
}

export function createFolder(token: string, name: string) {
  return request<Folder>("/api/folders", {
    method: "POST",
    body: JSON.stringify({ name })
  }, token);
}

export function updateFolder(token: string, id: number, name: string) {
  return request<Folder>(`/api/folders/${id}`, {
    method: "PUT",
    body: JSON.stringify({ name })
  }, token);
}

export function deleteFolder(token: string, id: number) {
  return request<void>(`/api/folders/${id}`, {
    method: "DELETE"
  }, token);
}

export function getTodos(
  token: string,
  status: TodoStatus = "all",
  search = "",
  folderId: number | null = null,
  page = 1,
  pageSize: PageSize = 10
) {
  const params = new URLSearchParams();

  if (status !== "all") {
    params.set("status", status);
  }

  if (search.trim()) {
    params.set("search", search.trim());
  }

  if (folderId !== null) {
    params.set("folderId", String(folderId));
  }

  params.set("page", String(page));
  params.set("pageSize", String(pageSize));

  const query = params.toString();

  return request<PagedResult<Todo>>(`/api/todos${query ? `?${query}` : ""}`, undefined, token);
}

export function createTodo(
  token: string,
  title: string,
  description?: string,
  folderId?: number | null
) {
  return request<Todo>("/api/todos", {
    method: "POST",
    body: JSON.stringify({ title, description, folderId })
  }, token);
}

export function updateTodo(
  token: string,
  id: number,
  todo: Partial<Pick<Todo, "title" | "description" | "folderId" | "isComplete">>
) {
  return request<Todo>(`/api/todos/${id}`, {
    method: "PUT",
    body: JSON.stringify(todo)
  }, token);
}

export function deleteTodo(token: string, id: number) {
  return request<void>(`/api/todos/${id}`, {
    method: "DELETE"
  }, token);
}
