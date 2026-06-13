"use client";

import { useEffect, useState } from "react";
import type { SavedProject } from "@/lib/types";
import { deleteSavedProject, readSavedProjects, upsertSavedProject } from "@/lib/storage";

export function useLocalProjects() {
  const [projects, setProjects] = useState<SavedProject[]>([]);

  useEffect(() => {
    setProjects(readSavedProjects());
  }, []);

  const save = (project: SavedProject) => {
    setProjects(upsertSavedProject(project));
  };

  const remove = (id: string) => {
    setProjects(deleteSavedProject(id));
  };

  return {
    projects,
    save,
    remove,
    refresh: () => setProjects(readSavedProjects())
  };
}
