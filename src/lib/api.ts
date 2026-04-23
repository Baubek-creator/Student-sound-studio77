// API client v2 — with auth token support

export type Episode = {
  id: string;
  title: string;
  description: string;
  author: string;
  audio_url: string;
  download_url: string;
  created_at: string;
  updated_at: string;
  duration_label?: string;
  play_count: number;
};

export type User = {
  id: string;
  username: string;
  email: string;
  role: string;
};

export type Analytics = {
  total_episodes: number;
  total_plays: number;
  total_users: number;
  top_episodes: { id: string; title: string; author: string; play_count: number }[];
};

const BASE = "http://localhost:5000";

function authHeaders(): HeadersInit {
  try {
    const raw = localStorage.getItem("spc_auth");
    if (raw) {
      const { token } = JSON.parse(raw);
      if (token) return { Authorization: `Bearer ${token}` };
    }
  } catch {}
  return {};
}

async function apiFetch(path: string, init: RequestInit = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { ...authHeaders(), ...(init.headers || {}) },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? `Request failed (${res.status})`);
  }
  return res;
}

// ── Auth ────────────────────────────────────────────────────────────────────

export async function apiRegister(username: string, email: string, password: string) {
  const res = await fetch(`${BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Register failed");
  return data as { token: string; role: string; username: string };
}

export async function apiLogin(username: string, password: string) {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Login failed");
  return data as { token: string; role: string; username: string };
}

// ── Episodes ─────────────────────────────────────────────────────────────────

export async function getEpisodes(q?: string): Promise<Episode[]> {
  const url = q ? `/api/episodes?q=${encodeURIComponent(q)}` : "/api/episodes";
  const res = await apiFetch(url);
  return res.json();
}

export async function getEpisode(id: string): Promise<Episode> {
  const res = await apiFetch(`/api/episodes/${id}`);
  return res.json();
}

export async function uploadEpisode(data: {
  title: string; description: string; author: string; file: File;
}): Promise<Episode> {
  const form = new FormData();
  form.append("title", data.title);
  form.append("description", data.description);
  form.append("author", data.author);
  form.append("audio", data.file);
  const res = await apiFetch("/api/episodes", { method: "POST", body: form });
  return res.json();
}

export async function editEpisode(
  id: string, data: { title: string; description: string; author: string }
): Promise<Episode> {
  const res = await apiFetch(`/api/episodes/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteEpisode(id: string): Promise<void> {
  await apiFetch(`/api/episodes/${id}`, { method: "DELETE" });
}

export async function incrementPlay(id: string): Promise<void> {
  await fetch(`${BASE}/api/episodes/${id}/play`, { method: "POST" }).catch(() => {});
}

export async function getAnalytics(): Promise<Analytics> {
  const res = await apiFetch("/api/analytics");
  return res.json();
}

export function resolveAudioUrl(audio_url: string): string {
  if (audio_url.startsWith("http")) return audio_url;
  return `${BASE}${audio_url}`;
}

export function resolveDownloadUrl(download_url: string): string {
  return `${BASE}${download_url}`;
}

export async function apiForgotPassword(username: string, email: string) {
  const res = await fetch(`${BASE}/api/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Failed");
  return data as { reset_token: string; username: string };
}

export async function apiResetPassword(reset_token: string, new_password: string) {
  const res = await fetch(`${BASE}/api/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reset_token, new_password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Failed");
  return data as { token: string; role: string; username: string };
}
