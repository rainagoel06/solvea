"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SavedRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/library?tab=saved");
  }, [router]);

  return null;
}
