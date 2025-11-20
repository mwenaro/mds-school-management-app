import { useEffect, useState } from "react";
import { syncWithServer } from "../lib/offline";

export function useOfflineSync(apiBaseUrl: string, collection: string, intervalMs = 30000) {
  const [status, setStatus] = useState<"idle" | "syncing" | "ok" | "error">("idle");

  useEffect(() => {
    let mounted = true;
    let timer: NodeJS.Timeout | null = null;

    const run = async () => {
      if (!mounted) return;
      setStatus("syncing");
      try {
        const res = await syncWithServer(apiBaseUrl, collection);
        if (!mounted) return;
        setStatus("ok");
      } catch (err) {
        if (!mounted) return;
        setStatus("error");
      }
    };

    // initial run
    run();
    timer = setInterval(run, intervalMs);

    return () => {
      mounted = false;
      if (timer) clearInterval(timer);
    };
  }, [apiBaseUrl, collection, intervalMs]);

  return { status };
}
