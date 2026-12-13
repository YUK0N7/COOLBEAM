import { streamResponse } from "@lovable.dev/ai-gateway";
import {
  adviceSchema,
  FORBIDDEN_LANGUAGE,
  type AdviceContext,
  type AdviceResponse,
} from "./studio/advice";

const INSTRUCTIONS = `You are a resilience planning assistant inside CoolBeam AI, a demo urban climate studio.
You receive one neighbourhood's scenario and the district summary as JSON.
Write a one-sentence executive summary, exactly 3 recommendations ranked 1 to 3, and a short data limitations note.
Each recommendation has: issue, action, benefit, tradeoff. Keep every field to one or two plain sentences and cite the numbers given.
Hard rules:
- Heat is only the dimensionless Heat Exposure Index (HEI). Never mention temperature, degrees, Celsius, Fahrenheit or forecasts.
- Never mention money, costs, budgets, payback or currency.
- Carbon scope is A1-A3 structural concrete and steel only. No operational, maintenance or end-of-life carbon.
- Material changes need structural verification and verified EPDs; describe them as proposed, never achieved.
- All data is illustrative demo data and unverified.`;

const recommendation = {
  type: "object",
  additionalProperties: false,
  required: ["priority", "issue", "action", "benefit", "tradeoff"],
  properties: {
    priority: { type: "integer" },
    issue: { type: "string" },
    action: { type: "string" },
    benefit: { type: "string" },
    tradeoff: { type: "string" },
  },
};

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "recommendations", "limitations"],
  properties: {
    summary: { type: "string" },
    recommendations: { type: "array", items: recommendation },
    limitations: { type: "string" },
  },
};

export async function generateAdvice(context: AdviceContext): Promise<AdviceResponse> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6.1-sol",
      instructions: INSTRUCTIONS,
      input: `Scenario JSON:\n${JSON.stringify(context)}\nReturn JSON with exactly 3 recommendations.`,
      text: { format: { type: "json_schema", name: "climate_advice", schema, strict: true } },
    });
    let text = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") text += event.delta;
    }
    const parsed = adviceSchema.safeParse(JSON.parse(text));
    if (!parsed.success) return { ok: false };
    if (FORBIDDEN_LANGUAGE.test(JSON.stringify(parsed.data))) return { ok: false };
    const recommendations = parsed.data.recommendations.map((r, i) => ({ ...r, priority: i + 1 }));
    return { ok: true, advice: { ...parsed.data, recommendations } };
  } catch (error) {
    console.error("Guidance generation failed", error);
    return { ok: false };
  }
}
