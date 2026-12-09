"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function PlayRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/quiz-and-play?tab=play");
  }, [router]);

  return null;
}
