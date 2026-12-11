"use client";

import { Suspense, lazy, useEffect, useRef, useState } from "react";
import type { InitialPaletteTrigger } from "./CommandPalette";

const CommandPalette = lazy(() =>
  import("./CommandPalette").then((mod) => ({ default: mod.CommandPalette })),
);

export function CommandPaletteLoader() {
  const [mounted, setMounted] = useState(false);
  const [initialTrigger, setInitialTrigger] = useState<InitialPaletteTrigger>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (mountedRef.current) return;

    const handleOpen = (event?: Event) => {
      if (mountedRef.current) return;
      const trigger = (event as CustomEvent<{ trigger?: string }> | undefined)?.detail?.trigger;
      mountedRef.current = true;
      setInitialTrigger(trigger === "hover" ? "hover" : "pin");
      setMounted(true);
    };

    const handleClose = () => {
      if (!mountedRef.current) return;
      setInitialTrigger(null);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (mountedRef.current) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        mountedRef.current = true;
        setInitialTrigger("pin");
        setMounted(true);
      }
    };

    window.addEventListener("command-palette-open", handleOpen);
    window.addEventListener("command-palette-close", handleClose);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("command-palette-open", handleOpen);
      window.removeEventListener("command-palette-close", handleClose);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (!mounted) {
    return <div id="command-palette-dialog" hidden aria-hidden="true" />;
  }

  return (
    <Suspense fallback={<div id="command-palette-dialog" hidden aria-hidden="true" />}>
      <CommandPalette initialTrigger={initialTrigger} />
    </Suspense>
  );
}
