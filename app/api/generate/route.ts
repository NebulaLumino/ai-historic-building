import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { building } = await req.json();

    if (!building?.trim()) {
      return NextResponse.json({ error: "Please describe the historic building." }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "API key not configured." }, { status: 500 });
    }

    const client = new OpenAI({ apiKey, baseURL: "https://api.deepseek.com/v1" });

    const response = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert architectural historian and historic preservation specialist specializing in building pathology, structural assessment, conservation methodology, and heritage regulations. Generate comprehensive preservation assessments grounded in architectural history and building science. Format responses with ## section headers, **bold** key terms, and structured sections.`,
        },
        {
          role: "user",
          content: `Generate a comprehensive historic building preservation assessment for the following structure.\n\nBuilding Description:\n${building}\n\nPlease provide:\n1. **Building Identification** — Architectural style, construction period, builder/architect (if known), original function, and current status.\n2. **Architectural Description** — Layout, structural system, materials, notable features, and decorative elements.\n3. **Historical Significance** — The building&apos;s history, notable events, occupants, and its importance in architectural, social, or cultural history.\n4. **Condition Assessment** — Current physical condition including structural issues, material decay, moisture damage, biological growth, and previous alterations.\n5. **Threats & Risk Factors** — Environmental threats, development pressure, neglect, natural hazards, and other risks to the building&apos;s survival.\n6. **Preservation Priorities** — Critical interventions needed, recommended order of work, and which features are most significant and should be preserved.\n7. **Conservation Methodology** — Recommended approaches to repair and conservation including appropriate materials, techniques, and international standards (e.g., Venice Charter principles).\n8. **Legal & Regulatory Context** — Heritage designation status, planning permissions likely needed, and applicable preservation standards.\n9. **Suggested Adaptive Uses** — If the building&apos;s original use is no longer viable, what alternative uses might be appropriate?\n\nFormat with ## section headers and bullet points where appropriate.`,
        },
      ],
    });

    const output = response.choices[0]?.message?.content || "No response generated.";
    return NextResponse.json({ output });
  } catch (err: unknown) {
    console.error("Generate error:", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
