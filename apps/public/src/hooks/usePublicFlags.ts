import { toErrorMessage } from "@multitrack/api-client";
import { useEffect, useState } from "react";
import { hidePublicResults, loadPublicFlags, onPublicFlagsChange, type PublicFlags } from "../services/publicSite";

export function usePublicFlags(refresh = false) {
  const [flags, setFlags] = useState<PublicFlags | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const unsubscribe = onPublicFlagsChange((value) => {
      setFlags(value);
      setError("");
    });
    loadPublicFlags(refresh)
      .then((value) => {
        if (active) setFlags(value);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        if (refresh) hidePublicResults();
        setError(toErrorMessage(reason));
        setFlags(null);
      });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [refresh]);

  return { flags, error, ready: flags !== null || error !== "" };
}
