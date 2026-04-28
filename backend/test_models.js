require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
    try {
        const models = await genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        console.log("1.5 flash works?");
    } catch(e) { console.log("1.5 error", e.message); }
    
    // We can't actually list models directly using getGenerativeModel, we need to test them.
    const modelsToTest = [
        'gemini-1.5-flash',
        'gemini-1.5-flash-8b',
        'gemini-2.0-flash',
        'gemini-2.0-flash-lite',
        'gemini-2.5-flash',
        'gemini-flash-latest'
    ];

    for (const m of modelsToTest) {
        try {
            const model = genAI.getGenerativeModel({ model: m });
            const result = await model.generateContent("Hello");
            console.log(`Model ${m} SUCCESS! Text: ${result.response.text().substring(0, 20)}`);
        } catch (error) {
            console.log(`Model ${m} FAILED: ${error.message.substring(0, 100)}`);
        }
    }
}

listModels();
