require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI('AIzaSyD1feWfXofGDoK131PtNN6ZXAYk_XG4qvw');

async function testKey() {
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });
        const result = await model.generateContent("Say 'hello'");
        console.log(`SUCCESS: ${result.response.text().trim()}`);
    } catch (error) {
        console.log(`FAILED: ${error.message}`);
    }
}

testKey();
