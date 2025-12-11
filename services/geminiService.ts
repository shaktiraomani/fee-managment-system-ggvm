import { GoogleGenAI } from "@google/genai";
import { Student, ClassFeeStructure } from "../types";

const getAiClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        console.warn("API Key not found for Gemini.");
        return null;
    }
    return new GoogleGenAI({ apiKey });
};

export const generateFeeReminder = async (student: Student, dueAmount: number) => {
    const ai = getAiClient();
    if (!ai) return "Error: API Key missing.";

    const prompt = `
    Context: You are an AI assistant for a school named "Gyan Ganga Vidhya Mandir".
    Task: Write a polite but firm WhatsApp message to the parent of ${student.name} (Father: ${student.fatherName}).
    Details:
    - Account No: ${student.accountNo}
    - Total Pending Amount: ₹${dueAmount}
    - Please request them to clear the dues at the earliest to avoid late fees.
    - Keep it short and professional.
    - End with "Regards, Principal".
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Gemini Error:", error);
        return "Failed to generate reminder.";
    }
};

export const analyzeFeeData = async (students: Student[], classes: ClassFeeStructure[]) => {
    const ai = getAiClient();
    if (!ai) return "Error: API Key missing.";

    // Summarize data to send to AI (avoid sending too much raw JSON)
    const summary = students.map(s => ({
        class: s.currentClassId,
        backBalance: s.backBalance,
        transactionsCount: s.transactions.length
    }));

    const prompt = `
    Analyze this school fee data.
    Total Students: ${students.length}
    Data Summary: ${JSON.stringify(summary.slice(0, 20))}... (truncated for brevity)
    
    Provide 3 brief insights for the school administrator regarding:
    1. Collection efficiency potential.
    2. Suggestion for clearing back balances.
    3. A motivational quote for the staff.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Gemini Error:", error);
        return "Analysis currently unavailable.";
    }
};