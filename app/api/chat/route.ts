import { ChatGroq } from "@langchain/groq";
import {
  SystemMessage,
  HumanMessage,
  AIMessage,
} from "@langchain/core/messages";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { messages } = await request.json();

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "Groq API key is missing." },
        { status: 500 }
      );
    }

    const chatModel = new ChatGroq({
      apiKey: process.env.GROQ_API_KEY,
      model: "openai/gpt-oss-120b",
      temperature: 0.7,
    });

    const chatMessages = [
      new SystemMessage(
        "You are a helpful AI assistant. Answer questions clearly and politely. Use Markdown formatting when useful."
      ),
      ...messages.map((message: { role: string; content: string }) => {
        if (message.role === "user") {
          return new HumanMessage(message.content);
        }
        return new AIMessage(message.content);
      }),
    ];

    const response = await chatModel.invoke(chatMessages);

    return NextResponse.json({
      reply: response.content,
    });
  } catch (error) {
    console.error("Chat API error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}