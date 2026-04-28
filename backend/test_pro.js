require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function testProModels() {
    const modelsToTest = [
        'gemini-pro',
        'gemini-1.5-pro',
        'gemini-1.5-pro-latest',
        'gemini-2.0-pro-exp-02-05',
        'gemini-2.5-pro'
    ];

    let found = false;
    for (const m of modelsToTest) {
        try {
            const model = genAI.getGenerativeModel({ model: m });
            const result = await model.generateContent("Say 'yes'");
            console.log(`Model ${m} SUCCESS! Text: ${result.response.text().trim()}`);
            found = true;
        } catch (error) {
            console.log(`Model ${m} FAILED: ${error.message.split('\n')[0]}`);
        }
    }
    
    if(!found) console.log("ALL MODELS EXHAUSTED.");
}

testProModels();
