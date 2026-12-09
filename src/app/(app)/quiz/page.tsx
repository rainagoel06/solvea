"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function QuizRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/quiz-and-play?tab=quiz");
  }, [router]);

  return null;
}
