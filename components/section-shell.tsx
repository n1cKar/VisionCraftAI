import type { ReactNode } from "react";
import { cx } from "@/lib/utils";

export function SectionShell({
  eyebrow,
  title,
  children,
  className
}: {
  eyebrow?: string;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cx("mx-auto max-w-7xl px-3 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16", className)}>
      {eyebrow || title ? (
        <div className="mb-8 max-w-3xl">
          {eyebrow ? <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan">{eyebrow}</p> : null}
          {title ? <h2 className="mt-3 text-2xl font-semibold text-white sm:text-4xl">{title}</h2> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}
