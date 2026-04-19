import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "sk-build-time-dummy",
  baseURL: "https://api.deepseek.com/v1",
});

export async function POST(req: NextRequest) {
  try {
    const { action, responses, stage, userInput } = await req.json();

    if (action === "screen") {
      const completion = await client.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: `You are a compassionate postpartum mental health AI assistant. The user is completing a postpartum mental health check-in. Based on their responses, provide: 1) A gentle, non-diagnostic summary of how they're doing, 2) 2-3 personalized self-care recommendations specific to the postpartum period (e.g., sleep, nutrition, connection, movement), 3) A warm encouragement note. Format warmly and accessibly. Include a reminder that this is not a clinical diagnosis and to consult a provider.` },
          { role: "user", content: `My postpartum check-in responses: ${JSON.stringify(responses || {})}. I'm at ${stage || "a few weeks"} postpartum. Provide my check-in summary and recommendations.` },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      });
      return NextResponse.json({ result: completion.choices[0].message.content });
    }

    if (action === "resource") {
      const completion = await client.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: `You are a postpartum mental health resource assistant. Based on the user's needs and location hints, recommend: 1) Types of professional resources (therapists specializing in postpartum, postpartum psychiatrists, support groups), 2) Online resources (PPD support hotlines, apps, communities), 3) Questions to ask a provider. Be practical and reassuring.` },
          { role: "user", content: userInput || "I need postpartum mental health resources. I'm feeling overwhelmed and anxious since having my baby." },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      });
      return NextResponse.json({ result: completion.choices[0].message.content });
    }

    if (action === "selfCare") {
      const completion = await client.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: `You are a warm postpartum self-care coach. Generate a simple, achievable 3-day self-care plan for a new parent. Focus on tiny, realistic actions (5-15 minutes each) that support mental health. Include: rest, connection, movement, and nourishment. Be very practical and non-overwhelming. New parents need permission to start small.` },
          { role: "user", content: userInput || `I'm a new parent at ${stage || "early"} postpartum. Generate a gentle 3-day self-care plan for me.` },
        ],
        temperature: 0.7,
        max_tokens: 800,
      });
      return NextResponse.json({ result: completion.choices[0].message.content });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error: unknown) {
    console.error("DeepSeek API error:", error);
    return NextResponse.json(
      { error: "Failed to generate content. Please try again." },
      { status: 500 }
    );
  }
}
