const { GoogleGenerativeAI } = require("@google/generative-ai");

// Ensure your .env has GOOGLE_GEMINI_API_KEY
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY);

// MINDSET: Using Gemini 2.5 Flash because your dashboard shows it's available!
const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
  systemInstruction: `
You are an expert Code Reviewer with a passion for teaching. 
Your task is to conduct a professional code review that is easy for a BEGINNER to understand.

When reviewing the code:
1. Use simple, non-technical language where possible.
2. Explain WHY something is a problem.
3. Provide a clear, actionable solution and a "Corrected" code snippet.
4. Always be encouraging and helpful.

You MUST strictly respond in JSON format ONLY. Do not include markdown code blocks.
The JSON structure must be:
{
  "summary": "A very simple 1-sentence overview of the code quality.",
  "score": "A number from 1-10 (1 is bad, 10 is perfect).",
  "issues": [
    {
      "category": "Cleanliness / Performance / Security",
      "level": "Low / Medium / High",
      "description": "Beginner-friendly explanation of what's wrong.",
      "solution": "Exactly what to do to fix it, in simple steps.",
      "code_snippet": "The improved line or block of code. Use newlines (\\n) and proper indentation."
    }
  ],
  "corrected_code": "The full, perfect code after applying ALL fixes. Use newlines (\\n) and proper indentation to make it readable.",
  "overall_verdict": "A supportive final message with a tip for the future."
}
   `
});

async function generateContent(prompt) {
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    // Log the error for the VS Code terminal
    console.log("THE BIRD SAYS:", error.message);

    // Handle Quota (429) errors gracefully
    if (error.message.includes("429")) {
      return "The AI is taking a chai break (Limit reached). Please wait 30 seconds and try again!";
    }

    return "I'm having trouble finding the Librarian. Check your Google AI Studio project settings.";
  }
}

module.exports = generateContent;