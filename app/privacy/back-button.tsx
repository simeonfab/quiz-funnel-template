"use client";

import { useRouter } from "next/navigation";

export function BackButton() {
  const router = useRouter();
  const back = () => {
    if (window.history.length > 1) router.back();
    else router.push("/");
  };
  return (
    <button
      type="button"
      onClick={back}
      className="cursor-pointer self-start border-none bg-transparent p-0 text-sm text-ink-muted hover:text-accent"
    >
      ← Back
    </button>
  );
}
