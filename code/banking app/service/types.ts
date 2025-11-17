import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisData } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    transactions: {
      type: Type.ARRAY,
      description: "A list of all identified transactions.",
      items: {
        type: Type.OBJECT,
        properties: {
          description: {
            type: Type.STRING,
            description: "A brief description of the transaction."
          },
          date: {
            type: Type.STRING,
            description: "The date of the transaction in YYYY-MM-DD format."
          },
          amount: {
            type: Type.NUMBER,
            description: "The numerical value of the transaction."
          },
          type: {
            type: Type.STRING,
            enum: ["credit", "debit", "charge"],
            description: "The type of transaction: 'credit' for money in, 'debit' for money out, or 'charge' for a bank fee."
          }
        },
        required: ["description", "date", "amount", "type"]
      }
    },
    summary: {
      type: Type.OBJECT,
      description: "A summary of the financial totals.",
      properties: {
        totalCredit: {
          type: Type.NUMBER,
          description: "The sum of all credit transaction amounts."
        },
        totalDebit: {
          type: Type.NUMBER,
          description: "The sum of all debit transaction amounts."
        },
        totalCharges: {
          type: Type.NUMBER,
          description: "The sum of all bank charge amounts."
        },
        netFlow: {
            type: Type.NUMBER,
            description: "The net financial flow (total credit - total debit - total charges)."
        },
        currency: {
            type: Type.STRING,
            description: "The ISO 4217 currency code for the statement, e.g., 'USD', 'EUR', 'INR'."
        }
      },
      required: ["totalCredit", "totalDebit", "totalCharges", "netFlow", "currency"]
    }
  },
  required: ["transactions", "summary"]
};

export const analyzeStatement = async (file: { data: string; mimeType: string }, currency: string): Promise<AnalysisData> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
          parts: [
              {
                  inlineData: {
                      data: file.data,
                      mimeType: file.mimeType
                  }
              },
              {
                  text: `You are an expert financial analyst. Your task is to analyze the provided bank statement file. If the file is an image, first perform Optical Character Recognition (OCR) to extract all text. Then, identify all transactions, and categorize them based on the specified currency.

                  The currency for this statement is ${currency}. All monetary values in your response should be based on this currency.

                  Please perform the following steps:
                  1. Identify every transaction in the statement.
                  2. For each transaction, determine if it is a 'credit' (money in), a 'debit' (money out), or a 'charge' (a fee from the bank).
                  3. Extract the transaction description, the date (in YYYY-MM-DD format), and the numerical amount.
                  4. Calculate the sum of all credit amounts.
                  5. Calculate the sum of all debit amounts.
                  6. Calculate the sum of all charge amounts.
                  7. Calculate the net flow, which is total credits minus total debits and charges.
                  8. Return the results in a strict JSON format that adheres to the provided schema. The 'currency' field in the summary must be '${currency}'. Do not include any explanatory text, markdown formatting, or code fences before or after the JSON object.`
              }
          ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.1
      }
    });

    const jsonText = response.text.trim();
    const parsedData: AnalysisData = JSON.parse(jsonText);
    return parsedData;

  } catch (error) {
    console.error("Error analyzing statement with Gemini API:", error);
    throw new Error("Failed to analyze the statement. The file might be unsupported, corrupted, or the content may not match the selected currency. Please try another file.");
  }
};