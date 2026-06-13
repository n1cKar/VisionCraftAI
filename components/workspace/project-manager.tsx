"use client";

import { FolderOpen, Save, Trash2 } from "lucide-react";
import type { SavedProject } from "@/lib/types";

export function ProjectManager({
  projects,
  projectName,
  canSave,
  onProjectNameChange,
  onSave,
  onLoad,
  onDelete
}: {
  projects: SavedProject[];
  projectName: string;
  canSave: boolean;
  onProjectNameChange: (name: string) => void;
  onSave: () => void;
  onLoad: (project: SavedProject) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <section className="glass rounded-lg p-4 sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-cyan">Local Project Manager</p>
          <h2 className="mt-1 text-xl font-semibold text-white">Browser storage</h2>
        </div>
        <FolderOpen className="h-5 w-5 text-ember" />
      </div>

      <div className="mt-5 grid gap-3">
        <label className="block">
          <span className="text-sm text-white/62">Project name</span>
          <input
            value={projectName}
            onChange={(event) => onProjectNameChange(event.target.value)}
            className="focus-ring mt-2 w-full rounded-lg border border-white/12 bg-black/25 px-3 py-3 text-sm text-white placeholder:text-white/32"
            placeholder="VisionCraft model"
          />
        </label>
        <button
          type="button"
          disabled={!canSave}
          onClick={onSave}
          className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg bg-ember px-4 py-3 text-sm font-semibold text-ink transition hover:bg-mint disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Save className="h-4 w-4" />
          Save Project
        </button>
      </div>

      <div className="mt-5 grid gap-2">
        {projects.length ? (
          projects.map((project) => (
            <div key={project.id} className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3">
              <button type="button" onClick={() => onLoad(project)} className="min-w-0 flex-1 text-left">
                <span className="block truncate text-sm font-semibold text-white">{project.name}</span>
                <span className="block truncate text-xs text-white/45">{new Date(project.updatedAt).toLocaleString()}</span>
              </button>
              <button
                type="button"
                title="Delete project"
                aria-label="Delete project"
                onClick={() => onDelete(project.id)}
                className="focus-ring grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/7 text-white/55 hover:border-rose/40 hover:text-rose"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        ) : (
          <p className="rounded-lg border border-white/10 bg-white/[0.04] p-4 text-sm text-white/55">
            Saved projects appear here and never leave this browser.
          </p>
        )}
      </div>
    </section>
  );
}
