"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ExplorePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/ask");
  }, [router]);

  return (
    <div className="p-8 text-center text-sm text-muted">
      Redirecting to Ask Solvea…
    </div>
  );
}
