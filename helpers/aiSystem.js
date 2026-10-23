const { CohereClient } = require('cohere-ai');

const { getSection } = require("../pkg/config/index");

// Check API key
const cohere = new CohereClient({
    token: getSection("cohereAPI") || ""
});

// Function which communicates with Cohere to coordinate AI response 
const chatWithAI = async (prompt) => {
    try {
        const res = await cohere.v2.chat({
            model: "command-a-plus-05-2026",
            messages: [{ role: "user", content: prompt }],
            temperature: 0.1 // more precise, less creative
        });

        return {
            success: true,
            answer: res.message.content[1].text
        }
    } catch (err) {
        return {
            success: false,
            error: err.message
        }
    }
};

module.exports = { chatWithAI };