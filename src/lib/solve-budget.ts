/** These are waiting limits, not guarantees that upstream inference finishes in time. */
export const SOLVE_BUDGETS = {
  tracker: 2500,
  database: 4500,
  extract: 3000,
  google: 6500,
} as const;

/** Stop waiting and cancel I/O; never replay a generation whose outcome is unknown. */
export async function withinSolveBudget<T>(
  work: (signal: AbortSignal) => Promise<T>,
  milliseconds: number,
  fallback: T,
  parent?: AbortSignal,
): Promise<T> {
  if (parent?.aborted) return fallback;
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stop = () => {};
  const expired = new Promise<T>((resolve) => {
    stop = () => {
      controller.abort();
      resolve(fallback);
    };
    timer = setTimeout(stop, milliseconds);
    parent?.addEventListener("abort", stop, { once: true });
  });
  try {
    return await Promise.race([work(controller.signal), expired]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
    parent?.removeEventListener("abort", stop);
  }
}
