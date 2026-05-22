import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API Key is not configured. Please set the GEMINI_API_KEY environment variable." },
        { status: 400 }
      );
    }

    const { domain, experienceLevel, messages, candidateName } = await req.json();

    if (!domain || !experienceLevel || !messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Missing or invalid parameters. 'domain', 'experienceLevel', and a list of 'messages' are required." },
        { status: 400 }
      );
    }

    const name = candidateName || 'candidate';

    // Format the transcript for Gemini
    const formattedTranscript = messages
      .map((m: { sender: string; message: string }) => `${m.sender === 'interviewer' ? 'Interviewer (Alex)' : name}: ${m.message}`)
      .join('\n\n');

    const prompt = `You are an expert technical interviewer evaluating a mock interview session for candidate ${name}.
Analyze the transcript below and provide a detailed assessment.

Domain: ${domain}
Experience Level: ${experienceLevel}
Candidate Name: ${name}

Transcript:
${formattedTranscript}

Perform a rigorous evaluation. Assess their answers:
- Check for technical correctness, precision of definitions, and overall domain knowledge.
- Evaluate how they approached problem solving (e.g. step-by-step logic, analysis of constraints).
- Check their communication clarity and structure.
- Look at code quality if code snippets were discussed or typed.
- Look at their system thinking (scaling, trade-offs, caching, database choices) if applicable.

Calculate category scores out of 100 for:
1. Technical
2. Problem Solving
3. Communication
4. Code Quality
5. System Thinking

Compute an overall score (average of the 5 categories) and map it to a letter grade:
- 90+ = A
- 75-89 = B
- 50-74 = C
- Below 50 = D

Provide a brief, high-quality, professional assessment summary paragraph analyzing their performance, strengths, and areas to improve.`;

    const requestBody = {
      contents: [
        {
          parts: [
            { text: prompt }
          ]
        }
      ],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            overall_score: { type: "INTEGER" },
            overall_grade: { type: "STRING" },
            assessment_summary: { type: "STRING" },
            scores: {
              type: "OBJECT",
              properties: {
                technical: { type: "INTEGER" },
                problem_solving: { type: "INTEGER" },
                communication: { type: "INTEGER" },
                code_quality: { type: "INTEGER" },
                system_thinking: { type: "INTEGER" }
              },
              required: ["technical", "problem_solving", "communication", "code_quality", "system_thinking"]
            }
          },
          required: ["overall_score", "overall_grade", "assessment_summary", "scores"]
        }
      }
    };

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API request failed:", errorText);
      return NextResponse.json(
        { error: `Gemini API request failed: ${response.statusText}` },
        { status: 500 }
      );
    }

    const data = await response.json();
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!responseText) {
      console.error("Unexpected Gemini API response structure:", JSON.stringify(data));
      return NextResponse.json(
        { error: "Invalid response structure from Gemini API." },
        { status: 500 }
      );
    }

    try {
      const evaluation = JSON.parse(responseText);
      return NextResponse.json(evaluation);
    } catch (parseError) {
      console.error("Failed to parse Gemini evaluation JSON:", responseText, parseError);
      return NextResponse.json(
        { error: "Failed to parse structured evaluation details." },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error("Error in evaluation endpoint:", error);
    const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred during evaluation.";
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
