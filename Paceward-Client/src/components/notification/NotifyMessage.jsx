import { useEffect, useRef } from "react";
import notify from "../../utils/notify";

export default function NotifyMessage({
  message,
  type = "success",
  onShown,
  dedupeKey,
  options,
}) {
  const lastKeyRef = useRef(null);
  const lastMessageRef = useRef(null);

  useEffect(() => {
    if (!message) {
      lastKeyRef.current = null;
      lastMessageRef.current = null;
      return;
    }

    const resolvedKey = dedupeKey ?? `${type}:${message}`;
    if (lastKeyRef.current === resolvedKey && lastMessageRef.current === message) return;

    notify.show(message, type, options);
    lastKeyRef.current = resolvedKey;
    lastMessageRef.current = message;

    if (typeof onShown === "function") onShown();
  }, [dedupeKey, message, onShown, options, type]);

  return null;
}
