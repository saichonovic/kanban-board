import { OpenAI } from "openai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { cardTitle } = await request.json();

    if (!cardTitle) {
      return NextResponse.json(
        { error: "Card title is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OpenAI API key is not configured" },
        { status: 500 }
      );
    }

    const client = new OpenAI({ apiKey });

    const message = await client.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: `You are a helpful assistant that converts project management task titles into detailed feature implementation prompts for developers.

Given the following task title from a Kanban board: "${cardTitle}"

Generate a detailed, actionable prompt that a developer could give to Claude Code (an AI coding assistant) to implement this feature. The prompt should:
1. Clearly describe what needs to be built
2. Include relevant context and requirements
3. Suggest the approach or architecture if applicable
4. Be specific and actionable

Provide ONLY the prompt text, nothing else. Make it concise but comprehensive (2-4 sentences).`,
        },
      ],
    });

    const prompt = message.choices[0].message.content || "";

    return NextResponse.json({ prompt });
  } catch (error) {
    console.error("Error generating prompt:", error);
    return NextResponse.json(
      { error: "Failed to generate prompt" },
      { status: 500 }
    );
  }
}
