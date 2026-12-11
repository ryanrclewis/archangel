"use client";

import { Suspense, lazy } from "react";

const MermaidDiagram = lazy(() =>
  import("./MermaidDiagram").then((mod) => ({ default: mod.MermaidDiagram })),
);

export function MermaidDiagramLazy({ chart }: { chart: string }) {
  return (
    <Suspense
      fallback={
        <figure className="case-study-diagram" aria-label="Architecture diagram">
          <pre className="case-study-code">
            <code>{chart}</code>
          </pre>
        </figure>
      }
    >
      <MermaidDiagram chart={chart} />
    </Suspense>
  );
}
