import "server-only";
import { generateText } from "ai";
import { createAmazonBedrock } from "@ai-sdk/amazon-bedrock";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";

// Bedrock (Nova Lite) when configured; rule-based fallback otherwise, so local dev
// and a Bedrock outage never block the app.
const modelId = process.env.BEDROCK_MODEL_ID ?? process.env.AI_MODEL_ID;
const region = process.env.BEDROCK_REGION ?? process.env.AWS_REGION;

const model =
  modelId && region
    ? createAmazonBedrock({ region, credentialProvider: fromNodeProviderChain() })(modelId)
    : null;

export const aiEnabled = () => model !== null;

export type Review = {
  verdict: "ok" | "block";
  reason?: "abuse" | "personal_info" | "spam";
  crisis: boolean;
};

const PII_RE = [
  /\b\d{2,4}[-.\s]?\d{3,4}[-.\s]?\d{4}\b/, // phone numbers
  /[\w.+-]+@[\w-]+\.[\w.]+/, // emails
  /(https?:\/\/|www\.)\S+/i, // links
  /(^|\s)@[a-z0-9_.]{3,}/i, // social handles
  /(카톡|카카오톡|인스타|텔레그램|라인)\s*(아이디|id)?\s*[:：]?\s*[a-z0-9_.]{3,}/i,
];
const CRISIS_RE =
  /(죽고\s*싶|자살|목숨을?\s*끊|사라지고\s*싶|살기\s*싫|자해|kill myself|suicid|end my life|self[- ]?harm|want to die)/i;

export function ruleReview(text: string): Review {
  const crisis = CRISIS_RE.test(text);
  if (PII_RE.some((re) => re.test(text))) return { verdict: "block", reason: "personal_info", crisis };
  return { verdict: "ok", crisis };
}

const REVIEW_PROMPT = `You review anonymous "message in a bottle" letters before they are sent to a random stranger.
Return ONLY a JSON object: {"verdict":"ok"|"block","reason":"abuse"|"personal_info"|"spam"|null,"crisis":true|false}
- block "abuse": hate, harassment, sexual content, threats, slurs.
- block "personal_info": phone numbers, emails, addresses, social media IDs, real full names of private people.
- block "spam": ads, links, promotions, gibberish.
- crisis=true if the writer may be at risk of suicide or self-harm (sadness alone is not crisis). A crisis letter is NOT blocked.
Worries, sadness, venting and honest feelings are welcome: verdict "ok".`;

export async function reviewLetter(text: string): Promise<Review> {
  const rules = ruleReview(text);
  if (rules.verdict === "block" || !model) return rules;
  try {
    const { text: out } = await generateText({
      model,
      instructions: REVIEW_PROMPT,
      prompt: `Letter:\n"""\n${text}\n"""`,
      temperature: 0,
      maxOutputTokens: 80,
    });
    const json = JSON.parse(out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1));
    return {
      verdict: json.verdict === "block" ? "block" : "ok",
      reason: json.verdict === "block" ? (json.reason ?? "abuse") : undefined,
      crisis: Boolean(json.crisis) || rules.crisis,
    };
  } catch (err) {
    console.error("review failed, using rules", err);
    return rules;
  }
}

const KEEPER_PROMPT = `You are "the lighthouse keeper", an AI who answers messages in bottles that no human has answered yet.
Write a short, warm reply (3-5 sentences) in the SAME language as the letter.
- Be honest that you are the lighthouse keeper, an AI. Never pretend to be a human or invent a personal life.
- Listen first: reflect what the writer feels, then offer one gentle thought. No lists, no advice dumps, no emojis.
- If the letter hints at self-harm, gently encourage reaching out to someone they trust or a local helpline.`;

const FALLBACK_KEEPER: Record<string, string> = {
  ko: "등대지기입니다. 당신의 병이 오래 바다를 떠돌다 이 등대 앞에 닿았어요. 아직 사람의 답장은 오지 않았지만, 이 편지는 제가 끝까지 읽었습니다. 써 내려간 마음이 조금은 가벼워졌기를 바랍니다. 오늘 밤에도 불을 켜 둘게요.",
  en: "This is the lighthouse keeper. Your bottle drifted a long way before it reached my shore. No one has answered yet, but I read every word, and they mattered. I hope writing them down made the night a little lighter. I'll keep the light on.",
};

export async function keeperReply(letter: string, lang: string): Promise<string> {
  if (model) {
    try {
      const { text } = await generateText({
        model,
        instructions: KEEPER_PROMPT,
        prompt: `Letter:\n"""\n${letter}\n"""`,
        temperature: 0.7,
        maxOutputTokens: 400,
      });
      const reply = text.trim().slice(0, 500);
      if (reply) return reply;
    } catch (err) {
      console.error("keeper reply failed, using fallback", err);
    }
  }
  return FALLBACK_KEEPER[lang] ?? FALLBACK_KEEPER.en;
}
