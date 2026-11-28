/** Share work only while a request is running; never retain an unredeemed answer. */
export function createSolveCoalescer<T>() {
  const running = new Map<string, Promise<T>>();
  return function coalesce(key: string, solve: () => Promise<T>): Promise<T> {
    const existing = running.get(key);
    if (existing) return existing;
    // Bound memory; requests above the bound still solve normally.
    if (running.size >= 128) return solve();
    const result = Promise.resolve().then(solve).finally(() => { running.delete(key); });
    running.set(key, result);
    return result;
  };
}