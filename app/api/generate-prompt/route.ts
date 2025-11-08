import { GoogleGenerativeAI } from "@google/generative-ai";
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

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is not configured" },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `You are a helpful assistant that converts project management task titles into detailed feature implementation prompts for developers.

Given the following task title from a Kanban board: "${cardTitle}"

Generate a detailed, actionable prompt that a developer could give to Claude Code (an AI coding assistant) to implement this feature. The prompt should:
1. Clearly describe what needs to be built
2. Include relevant context and requirements
3. Suggest the approach or architecture if applicable
4. Be specific and actionable

Provide ONLY the prompt text, nothing else. Make it concise but comprehensive (2-4 sentences).`;

    const result = await model.generateContent(prompt);
    const generatedPrompt = result.response.text();

    return NextResponse.json({ prompt: generatedPrompt });
  } catch (error) {
    console.error("Error generating prompt:", error);
    return NextResponse.json(
      { error: "Failed to generate prompt" },
      { status: 500 }
    );
  }
}
