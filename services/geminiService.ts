
import { GoogleGenAI, Type } from "@google/genai";
import { Client, Session, Transaction, RiskLevel, Booking } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeClientRisk = async (notes: string, interactions: number): Promise<{ riskLevel: RiskLevel; reason: string }> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze the following client notes and interaction history for safety risks in the context of independent service work. 
    Notes: "${notes}"
    Past Interactions: ${interactions}
    Return a risk assessment in JSON format with riskLevel (LOW, MEDIUM, HIGH, CRITICAL) and a short reason.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          riskLevel: { type: Type.STRING },
          reason: { type: Type.STRING }
        },
        required: ["riskLevel", "reason"]
      }
    }
  });

  try {
    const result = JSON.parse(response.text);
    return {
      riskLevel: result.riskLevel as RiskLevel,
      reason: result.reason
    };
  } catch (e) {
    return { riskLevel: RiskLevel.LOW, reason: "Unable to analyze" };
  }
};

export const forecastEarnings = async (transactions: Transaction[]): Promise<number> => {
  const history = transactions
    .filter(t => t.type === 'income')
    .map(t => ({ date: t.date, amount: t.amount }));

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Based on this income history: ${JSON.stringify(history)}, predict the total expected earnings for the remainder of this month. Return ONLY the number.`,
  });

  return parseFloat(response.text.replace(/[^0-9.]/g, '')) || 0;
};

export const forecastTaxes = async (transactions: Transaction[]): Promise<{ estimate: number; reasoning: string }> => {
  const data = transactions.map(t => ({ type: t.type, amount: t.amount, category: t.category }));
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze these financial records: ${JSON.stringify(data)}. Estimate quarterly taxes (assuming 25% of net profit) and provide a short breakdown.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          estimate: { type: Type.NUMBER },
          reasoning: { type: Type.STRING }
        }
      }
    }
  });
  return JSON.parse(response.text);
};

export const suggestScheduling = async (bookings: Booking[], availability: string[]): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Existing bookings: ${JSON.stringify(bookings)}. Current availability blocks: ${JSON.stringify(availability)}. Suggest optimal booking times to avoid burnout clusters and maximize gap efficiency. Keep it brief.`,
  });
  return response.text;
};

export const summarizeSessionTrends = async (sessions: Session[]): Promise<string> => {
  const notes = sessions.map(s => s.notes).join(". ");
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Summarize trends and safety flags from these session notes: "${notes}". Be professional and alert-focused.`,
  });
  return response.text;
};

export const processNLQuery = async (query: string, data: any): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Context Data: ${JSON.stringify(data)}
    User Query: "${query}"
    Act as a private assistant for an independent provider. Answer the query concisely using the data provided.`,
    config: {
      thinkingConfig: { thinkingBudget: 2000 }
    }
  });

  return response.text;
};
