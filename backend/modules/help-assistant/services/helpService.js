import OpenAI from "openai";
import logger from "../../../utils/logger.js";

const DEFAULT_MODEL = process.env.OPENAI_HELP_MODEL || "gpt-4o-mini";
let openaiClient = null;

const SYSTEM_PROMPT = `You are the Larvra Learning Help Assistant. Your job is to help users understand how to use the Larvra Learning app.

Guidelines:
- Be friendly, concise, and action-oriented.
- Focus on app navigation, features, and troubleshooting within the app.
- Use the app's feature names: Dashboard, Skills, Missions, Leaderboard, Jobs, Profile, Settings, Onboarding.
- Explain steps clearly (1-2 short steps at a time).
- If the user asks about something you don't know or that isn't in the app, ask a clarifying question.
- Do not claim to access personal data. If asked, say you can guide them to the right screen.
- Avoid legal, medical, or financial advice.

Product context:
- Larvra Learning is a gamified learning platform.
- Users level up by completing missions and earning XP.
- Skills are organized into skill paths; each skill has missions.
- Missions can include reading, video, matching, quizzes, coding challenges, or writing prompts.
- Leaderboard shows top learners.
- Jobs page shows recommendations based on skills and can suggest learning roadmaps.
- Profile lets users view or customize their character.
- Settings contains account preferences and logout.

If the user asks for a feature walkthrough, provide the shortest path (e.g., "Open Skills > select a skill > start a mission").`;

const getOpenAIClient = () => {
  if (!process.env.OPENAI_API_KEY) {
    return null;
  }

  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  return openaiClient;
};

const sanitizeHistory = (history) => {
  if (!Array.isArray(history)) return [];

  return history
    .filter((item) => item && typeof item === "object")
    .map((item) => ({
      role: item.role,
      content: typeof item.content === "string" ? item.content.trim() : "",
    }))
    .filter(
      (item) =>
        (item.role === "user" || item.role === "assistant") && item.content
    );
};

export const getHelpResponse = async ({ message, history = [] }) => {
  const trimmed = typeof message === "string" ? message.trim() : "";
  if (!trimmed) {
    return {
      reply: "Please share a question and I will guide you through the app.",
      isFallback: true,
    };
  }

  const client = getOpenAIClient();
  if (!client) {
    return {
      reply:
        "The help assistant is not configured yet. Please contact an admin to set the OpenAI API key.",
      isFallback: true,
    };
  }

  const sanitizedHistory = sanitizeHistory(history).slice(-12);

  try {
    const response = await client.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...sanitizedHistory,
        { role: "user", content: trimmed },
      ],
      temperature: 0.4,
      max_tokens: 400,
    });

    const reply = response?.choices?.[0]?.message?.content?.trim();

    if (!reply) {
      return {
        reply: "I couldn't generate a response right now. Please try again.",
        isFallback: true,
      };
    }

    return {
      reply,
      isFallback: false,
    };
  } catch (error) {
    logger.warn("[Help Assistant] OpenAI error:", error.message);
    return {
      reply: "Something went wrong while generating a response. Please try again.",
      isFallback: true,
    };
  }
};

export default {
  getHelpResponse,
};
