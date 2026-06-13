import type { Metadata } from "next";
import { Suspense } from "react";
import { WorkspaceApp } from "@/components/workspace/workspace-app";

export const metadata: Metadata = {
  title: "Generator Workspace"
};

export default function WorkspacePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 text-white/62">Loading VisionCraft AI...</div>}>
      <WorkspaceApp />
    </Suspense>
  );
}
