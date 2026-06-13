import type { SavedProject } from "./types";

const STORAGE_KEY = "visioncraft-ai-projects";

export function readSavedProjects(): SavedProject[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedProject[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeSavedProjects(projects: SavedProject[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

export function upsertSavedProject(project: SavedProject) {
  const projects = readSavedProjects();
  const next = [project, ...projects.filter((item) => item.id !== project.id)].slice(0, 12);
  writeSavedProjects(next);
  return next;
}

export function deleteSavedProject(id: string) {
  const next = readSavedProjects().filter((project) => project.id !== id);
  writeSavedProjects(next);
  return next;
}
