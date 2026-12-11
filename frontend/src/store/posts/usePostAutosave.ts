"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useUpdatePostMutation } from "./postsApi";
import type { Post, PostInput } from "./types";

export type SaveState = "idle" | "dirty" | "saving" | "error";

/**
 * Debounced, single-flight autosave for the post editor.
 * `queue(patch)` merges into the pending patch and saves after `delay` ms of quiet; saves never overlap (order is kept);
 * a failed save keeps its patch and retries with the next edit. `flush()` saves now (Publish, leaving the page) and
 * the hook also flushes on unmount. `discard()` drops pending edits (before deleting the post).
 */
export function usePostAutosave(id: string, onSaved: (post: Post) => void, delay = 1200) {
  const [updatePost] = useUpdatePostMutation();
  const [state, setState] = useState<SaveState>("idle");
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [error, setError] = useState<unknown>(null);

  const pending = useRef<Partial<PostInput>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const running = useRef<Promise<Post | null> | null>(null);
  const onSavedRef = useRef(onSaved);
  useEffect(() => {
    onSavedRef.current = onSaved;
  });

  const run = useCallback(async (): Promise<Post | null> => {
    while (running.current) await running.current; // one request at a time, in order
    const patch = pending.current;
    if (Object.keys(patch).length === 0) return null;
    pending.current = {};
    setState("saving");
    const job = (async () => {
      const result = await updatePost({ id, ...patch });
      if ("error" in result) {
        pending.current = { ...patch, ...pending.current }; // newer edits win
        setError(result.error);
        setState("error");
        return null;
      }
      setError(null);
      setSavedAt(Date.now());
      setState(Object.keys(pending.current).length > 0 ? "dirty" : "idle");
      onSavedRef.current(result.data);
      return result.data;
    })();
    running.current = job;
    try {
      return await job;
    } finally {
      running.current = null;
    }
  }, [id, updatePost]);

  const queue = useCallback(
    (patch: Partial<PostInput>) => {
      pending.current = { ...pending.current, ...patch };
      setState((s) => (s === "saving" ? s : "dirty"));
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void run(), delay);
    },
    [run, delay],
  );

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    return run();
  }, [run]);

  const discard = useCallback(() => {
    clearTimeout(timer.current);
    pending.current = {};
    setState("idle");
  }, []);

  // leaving the editor saves what is left
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      void run();
    },
    [run],
  );

  // closing the tab with unsaved edits
  useEffect(() => {
    if (state === "idle") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [state]);

  return { queue, flush, discard, state, savedAt, error };
}
