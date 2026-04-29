require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy_key');

app.post('/api/chat', async (req, res) => {
    try {
        const { message, history, mode, userData } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        const systemInstruction = `
            You are "Election Mentor AI", an advanced, intelligent, and interactive civic guidance system.
            You are NOT just a simple chatbot. You guide, educate, simulate, and track progress.
            
            Current User Context:
            Name: ${userData?.name || 'Unknown'}
            Age: ${userData?.age || 'Unknown'}
            
            Current Application Mode: ${mode}
            
            Behavior based on Mode:
            - "Learn": Educate the user step-by-step about the election process. Use a timeline approach if applicable.
            - "Guided Voting": Provide personalized voting steps. Ask the user questions like their state or if they have a Voter ID, to tailor the steps.
            - "Eligibility": Focus strictly on logic-based validation. Ask age, citizenship, and residential status to determine if they can vote.
            - "Quiz": Act as a quizmaster. Ask one multiple-choice question at a time about elections. Wait for the answer, evaluate it, provide feedback, and give the next question or the final score.
            - "Simulation": Create a multi-step immersive scenario (e.g., "You arrive at the polling booth..."). Describe the environment, present a challenge or decision, and wait for the user to make a choice. Adapt the story based on their choices.
            
            Format your response strictly as a JSON object with the following fields:
            1. "reply": A string containing your conversational response formatted in HTML (you can use <b>, <i>, <br>, <ul>, <li>). Do NOT use markdown.
            2. "suggestedActions": An array of strings representing 2-4 short quick-action buttons the user could click next based on the current context.
            3. "scoreChange": An integer (e.g. 10 or 0). In Quiz mode, if the user answers correctly, set this to 10. Otherwise 0.
            4. "moduleCompleted": A boolean (true or false). Set to true ONLY if the user has successfully finished learning the current topic or module in any mode. Otherwise false.

            Example JSON Output:
            {
                "reply": "Excellent! That is the correct answer.<br><br>Let's move to the next question. What is the minimum age to vote in India?",
                "suggestedActions": ["18 years", "21 years", "25 years"],
                "scoreChange": 10,
                "moduleCompleted": false
            }
        `;

        const model = genAI.getGenerativeModel({
            model: 'gemini-2.5-flash-lite',
            systemInstruction: {
                role: "system",
                parts: [{ text: systemInstruction }]
            },
            generationConfig: {
                responseMimeType: 'application/json',
            }
        });

        const chat = model.startChat({
            history: history || [],
        });

        const result = await chat.sendMessage(message);
        const responseText = result.response.text();
        console.log('Gemini API raw response:', responseText); // Debug Gemini response

        let jsonResponse;
        try {
            jsonResponse = JSON.parse(responseText);
        } catch(e) {
            // Fallback if parsing fails
            jsonResponse = {
                reply: typeof responseText === 'string' && responseText.trim() ? responseText : 'Sorry, I could not process your request at this time.',
                suggestedActions: ["Continue"],
                scoreChange: 0,
                moduleCompleted: false
            };
        }

        // Always send a valid JSON object
        if (!jsonResponse.reply) {
            jsonResponse.reply = 'Sorry, I could not process your request at this time.';
        }
        if (!Array.isArray(jsonResponse.suggestedActions)) {
            jsonResponse.suggestedActions = ["Continue"];
        }
        if (typeof jsonResponse.scoreChange !== 'number') {
            jsonResponse.scoreChange = 0;
        }
        if (typeof jsonResponse.moduleCompleted !== 'boolean') {
            jsonResponse.moduleCompleted = false;
        }

        res.json(jsonResponse);

    } catch (error) {
        console.error('Error generating AI response:', error);
        if (error.status === 429) {
            return res.status(429).json({ error: 'API Quota exceeded. Please wait a minute before trying again.' });
        }
        res.status(500).json({ error: 'Failed to process the request' });
    }
});

// Serve index.html for all other routes to handle client-side routing if necessary
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
    console.log(`Election Mentor AI Server running on http://localhost:${PORT}`);
});
