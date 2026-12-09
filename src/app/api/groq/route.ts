import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "GROQ_API_KEY is not configured in .env.local" }, { status: 500 });
    }

    const body = await req.json();
    const {
      action,
      question,
      subject,
      topic,
      difficulty,
      count,
      board,
      state,
      grade,
      stream,
      level,
      prompt,
      history,
      approach,
      finalAnswer,
      stepTitle,
      stepContent,
      kind,
    } = body;

    const selectedLevel = level || "Standard";
    let levelInstruction = "";
    if (selectedLevel === "Simple") {
      levelInstruction = "Explanation Mode: Simple — Explain concepts in easy, highly accessible, student-friendly language with everyday analogies and clear, uncomplicated steps. Avoid dense technical jargon.";
    } else if (selectedLevel === "Detailed") {
      levelInstruction = "Explanation Mode: Detailed — Provide comprehensive, in-depth academic explanations with thorough step-by-step reasoning, mathematical derivations, core principles, and illustrative examples.";
    } else {
      levelInstruction = "Explanation Mode: Standard — Provide clear, well-structured academic explanations aligned with standard textbook and curriculum guidelines.";
    }

    const boardContext = board
      ? `Curriculum Board: ${board}${state ? ` (${state})` : ""}, Grade: ${grade || "12"}${
          stream ? `, Stream: ${stream}` : ""
        }. Ensure question difficulty, terminology, notation, and step explanations strictly match this board's official syllabus.`
      : "Curriculum: Standard Academic Curriculum.";

    interface GroqChatMessage {
      role: "system" | "user" | "assistant";
      content: string;
    }

    // Helper for Groq API calls with model fallback for high availability
    const callGroqAPI = async (messages: GroqChatMessage[], isJson = true, temperature = 0.2, maxTokens = 2000) => {
      const models = [
        "qwen/qwen3.8-27b",
        "openai/gpt-oss-120b",
        "openai/gpt-oss-20b",
        "llama-3.3-70b-versatile",
        "llama-3.1-8b-instant"
      ];

      let lastError = "";

      for (const model of models) {
        try {
          const bodyPayload: {
            model: string;
            messages: GroqChatMessage[];
            temperature: number;
            max_tokens: number;
            response_format?: { type: string };
          } = {
            model,
            messages,
            temperature,
            max_tokens: maxTokens,
          };
          if (isJson) {
            bodyPayload.response_format = { type: "json_object" };
          }

          const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(bodyPayload),
          });

          if (res.ok) {
            const data = await res.json();
            const content = data.choices?.[0]?.message?.content;
            if (content) return content;
          } else {
            const errBody = await res.text();
            lastError = `Model ${model} failed (${res.status}): ${errBody}`;
          }
        } catch (e: unknown) {
          lastError = e instanceof Error ? e.message : "Fetch network error";
        }
      }

      throw new Error(lastError || "All Groq AI models failed to respond.");
    };

    // -------------------------------------------------------------------------
    // ACTION: suggest_questions — Dynamic 4-5 Suggested Questions Generation
    // -------------------------------------------------------------------------
    if (action === "suggest_questions") {
      if (!subject) {
        return NextResponse.json({ error: "Subject is required for suggested questions." }, { status: 400 });
      }

      const systemPrompt = `You are an educational AI assistant for students.

Student context:
Grade: ${grade || "12"}
Board: ${board || "CBSE"}${state ? ` (${state})` : ""}
Stream: ${stream || "General"}
Subject: ${subject}

Generate EXACTLY 4 to 5 general, fundamental, syllabus-aligned study questions for the student's grade and board in ${subject}.

Rules:
- Questions must be fundamental, syllabus-relevant, and suitable for practice.
- Do NOT include answers or solutions.
- Do NOT generate generic or out-of-syllabus questions.
- Return ONLY a valid JSON object with a single key "questions" containing an array of 4-5 question strings.

Example JSON output format:
{
  "questions": [
    "What is Newton's Second Law of Motion?",
    "Explain the difference between speed and velocity.",
    "What is electric potential?",
    "How does Ohm's Law work?",
    "Explain kinetic and potential energy."
  ]
}`;

      try {
        const content = await callGroqAPI(
          [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: `Generate 4-5 fundamental study questions for Grade ${grade || "12"} ${board || "CBSE"} ${stream ? `${stream} ` : ""}${subject}.`,
            },
          ],
          true,
          0.4,
          1000
        );

        const parsed = JSON.parse(content);
        if (parsed && Array.isArray(parsed.questions) && parsed.questions.length >= 3) {
          return NextResponse.json({ questions: parsed.questions.slice(0, 5) });
        } else {
          return NextResponse.json({ error: "Invalid suggested questions format returned from Groq." }, { status: 500 });
        }
      } catch (err: unknown) {
        return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to generate suggested questions." }, { status: 500 });
      }
    }

    // -------------------------------------------------------------------------
    // ACTION: solve — Ask Solvea AI Academic Tutor (Streaming Response)
    // -------------------------------------------------------------------------
    if (action === "solve") {
      if (!question || typeof question !== "string" || !question.trim()) {
        return NextResponse.json({ error: "A valid question prompt is required." }, { status: 400 });
      }

      const systemPrompt = `You are Ask Solvea, an AI tutor for students.

Student Context:
Grade: ${grade || "12"}
Board: ${board || "CBSE"}${state ? ` (${state})` : ""}
Stream: ${stream || "General"}
Subject: ${subject || "General Academics"}

Explain concepts according to the student's grade, board, stream, and subject.

Keep explanations accurate, clear, and age-appropriate.

Do not unnecessarily make explanations advanced.

For numerical/problem-solving questions:
1. Identify the given information.
2. State the relevant formula or concept.
3. Substitute the values.
4. Show the calculation step-by-step.
5. Give the final answer clearly.

For conceptual questions:
- Give a simple explanation first.
- Then explain the important details.
- Give an example when useful.
- End with a short key takeaway.

Never invent missing information.
If a question is ambiguous, ask the student for clarification.

Maintain context from previous messages so students can ask follow-up questions.`;

      const historyMessages = Array.isArray(history)
        ? history.map((m: { role: string; text: string }) => ({
            role: m.role === "user" ? "user" : "assistant",
            content: m.text,
          }))
        : [];

      const messages = [
        { role: "system", content: systemPrompt },
        ...historyMessages,
        { role: "user", content: question },
      ];

      // Streaming implementation with model fallback
      const models = [
        "qwen/qwen3.8-27b",
        "openai/gpt-oss-120b",
        "openai/gpt-oss-20b",
        "llama-3.3-70b-versatile",
        "llama-3.1-8b-instant"
      ];

      let groqRes: Response | null = null;
      let lastError = "";

      for (const model of models) {
        try {
          const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model,
              messages,
              temperature: 0.3,
              max_tokens: 2000,
              stream: true,
            }),
          });

          if (res.ok && res.body) {
            groqRes = res;
            break;
          } else {
            const errText = await res.text();
            lastError = `Model ${model} failed (${res.status}): ${errText}`;
          }
        } catch (e: unknown) {
          lastError = e instanceof Error ? e.message : "Fetch network error";
        }
      }

      if (!groqRes || !groqRes.body) {
        return NextResponse.json(
          { error: lastError || "All Groq AI models failed to stream response." },
          { status: 500 }
        );
      }

      const groqBody = groqRes.body;
      const streamResponse = new ReadableStream({
        async start(controller) {
          const reader = groqBody.getReader();
          const decoder = new TextDecoder();
          let buffer = "";

          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;

              buffer += decoder.decode(value, { stream: true });
              const lines = buffer.split("\n");
              buffer = lines.pop() || "";

              for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed || trimmed.startsWith(":")) continue;
                if (trimmed === "data: [DONE]") continue;

                if (trimmed.startsWith("data: ")) {
                  const jsonStr = trimmed.slice(6);
                  try {
                    const parsed = JSON.parse(jsonStr);
                    const contentDelta = parsed.choices?.[0]?.delta?.content;
                    if (contentDelta) {
                      controller.enqueue(new TextEncoder().encode(contentDelta));
                    }
                  } catch {
                    // Ignore line parse errors
                  }
                }
              }
            }
          } catch (err) {
            controller.error(err);
          } finally {
            controller.close();
          }
        },
      });

      return new Response(streamResponse, {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    // -------------------------------------------------------------------------
    // ACTION: quiz — Dynamic Board-Aligned MCQ Quiz Generation
    // -------------------------------------------------------------------------
    if (action === "quiz") {
      const qCount = count || 5;
      const excludedList = Array.isArray(body.excludedQuestions) && body.excludedQuestions.length > 0
        ? `Previous questions to EXCLUDE (do not generate duplicate or similar questions):
${body.excludedQuestions.map((q: string, i: number) => `${i + 1}. ${q}`).join("\n")}`
        : "No previous questions to exclude.";

      const quizSystemPrompt = `You are an educational AI generating curriculum-aligned questions.

Student information:
- Grade: ${grade || "12"}
- Board: ${board || "CBSE"}${state ? ` (${state})` : ""}
- Stream: ${stream || "General"}
- Subject: ${subject || "General Academics"}
- Chapter/Topic: ${topic || "General"}

Quiz configuration:
- Quiz type: ${body.quizType || "Quick Quiz"}
- Difficulty: ${difficulty || "Medium"}
- Number of questions: ${qCount}

Rules:
1. Follow the selected curriculum.
2. Generate questions appropriate for the selected grade (${grade || "12"}).
3. Follow the selected board's (${board || "CBSE"}) syllabus and terminology.
4. Follow the selected stream (${stream || "General"}) and subject (${subject || "General Academics"}).
5. Respect the requested chapter/topic (${topic || "General"}).
6. Respect the requested difficulty (${difficulty || "Medium"}).
7. Do not generate generic or unrelated questions.
8. Do not repeat previous questions supplied in the excluded-question list.
9. Make each question different.
10. Ensure the answer is factually correct.
11. Ensure MCQ options contain only one correct answer where applicable.
12. Return structured JSON that matches the application's expected schema.

Difficulty rules:

EASY:
- foundational concepts
- straightforward application
- simple calculations
- direct syllabus-based questions

MEDIUM:
- conceptual application
- moderate reasoning
- multi-step problems
- moderate exam-style questions

HARD:
- advanced application within the student's curriculum
- multi-step reasoning
- multi-concept questions
- challenging numerical/case-based questions where appropriate
- difficult but still syllabus-relevant questions

Never make a question harder simply by using complicated wording.

${excludedList}

Return ONLY a valid JSON object with a single key "questions":
{
  "questions": [
    {
      "prompt": "Clear, board and grade-appropriate question prompt...",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Detailed step-by-step explanation explaining why the correct answer is right according to the curriculum."
    }
  ]
}`;

      try {
        const content = await callGroqAPI(
          [
            { role: "system", content: quizSystemPrompt },
            {
              role: "user",
              content: `Generate ${qCount} ${difficulty || "Medium"} difficulty ${body.quizType || "Quick Quiz"} multiple-choice questions for Grade ${grade || "12"} ${board || "CBSE"} ${subject || ""} - ${topic || ""}.`,
            },
          ],
          true,
          0.3,
          2500
        );

        const parsed = JSON.parse(content);
        return NextResponse.json(parsed);
      } catch (err: unknown) {
        return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to reach Groq AI for Quiz." }, { status: 500 });
      }
    }

    // -------------------------------------------------------------------------
    // ACTION: followup - Multi-Turn Chat with History & Level Tuning
    // -------------------------------------------------------------------------
    if (action === "followup") {
      if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
        return NextResponse.json({ error: "A valid prompt string is required." }, { status: 400 });
      }

      const historyMessages: GroqChatMessage[] = Array.isArray(history)
        ? history.map((m: { role: string; text: string }) => ({
            role: m.role === "user" ? ("user" as const) : ("assistant" as const),
            content: m.text,
          }))
        : [];

      const systemPrompt = `You are Solvea, a friendly, highly accurate AI academic tutor.
${levelInstruction}
${boardContext}
${subject ? `Subject: ${subject}` : "Auto-detect subject from discussion"}. ${topic ? `Topic: ${topic}` : ""}.
${question ? `Problem Context: "${question}"` : ""}
${approach ? `Approach: "${approach}"` : ""}
${finalAnswer ? `Final Answer: "${finalAnswer}"` : ""}

Answer accurately, clearly, and grade-appropriately for Grade ${grade || "8"} (${board || "CBSE"} curriculum) in ${selectedLevel} mode.
Maintain full context of the discussion history. If uncertain about any details, state your uncertainty explicitly.`;

      const messages: GroqChatMessage[] = [
        { role: "system", content: systemPrompt },
        ...historyMessages,
        { role: "user", content: prompt },
      ];

      try {
        const answer = await callGroqAPI(messages, false, 0.3, 800);
        return NextResponse.json({ answer });
      } catch (err: unknown) {
        return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to reach Groq AI for Followup." }, { status: 500 });
      }
    }

    // -------------------------------------------------------------------------
    // ACTION: explain_step - Real-Time AI Step Breakdown
    // -------------------------------------------------------------------------
    if (action === "explain_step") {
      try {
        const content = await callGroqAPI(
          [
            {
              role: "system",
              content: `You are Solvea, an expert AI tutor. ${boardContext}
${levelInstruction}
The student is inspecting Step "${stepTitle || ""}" of a solution:
Step Content: "${stepContent || ""}"
Context Question: "${question || ""}"

Action requested: "${kind}" (explain in plain terms | simplify | alternative method | why is this valid).
Provide a clear 2-4 sentence explanation tailored to this request according to ${board || "CBSE"} Grade ${grade || 8} curriculum standard.`,
            },
            {
              role: "user",
              content: `Provide a "${kind}" note for step "${stepTitle}".`,
            },
          ],
          false,
          0.3,
          350
        );

        return NextResponse.json({ content });
      } catch (err: unknown) {
        return NextResponse.json({ error: err instanceof Error ? err.message : "Failed to reach Groq AI for Step Breakdown." }, { status: 500 });
      }
    }

    return NextResponse.json({ error: "Invalid action specified." }, { status: 400 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Unknown server error";
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
