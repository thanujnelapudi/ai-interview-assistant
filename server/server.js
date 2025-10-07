const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 8000;

app.use(cors());
app.use(express.json());

// --- MOCK DATA ---
const questions = [
  // Easy
  { text: "What is JSX?", time: 20, difficulty: "Easy" },
  { text: "Explain the difference between `let`, `const`, and `var` in JavaScript.", time: 20, difficulty: "Easy" },
  // Medium
  { text: "What are React Hooks? Name two common ones.", time: 60, difficulty: "Medium" },
  { text: "What is the purpose of middleware in Express.js?", time: 60, difficulty: "Medium" },
  // Hard
  { text: "Describe the concept of lifting state up in React.", time: 120, difficulty: "Hard" },
  { text: "Explain how asynchronous operations work in Node.js, mentioning the event loop.", time: 120, difficulty: "Hard" },
];

const keywords = {
    "What is JSX?": ["syntax", "extension", "javascript", "xml", "react", "elements"],
    "Explain the difference between `let`, `const`, and `var` in JavaScript.": ["scope", "block", "function", "hoisting", "reassign", "immutable"],
    "What are React Hooks? Name two common ones.": ["functions", "state", "lifecycle", "usestate", "useeffect"],
    "What is the purpose of middleware in Express.js?": ["request", "response", "res", "req", "next", "function", "pipeline"],
    "Describe the concept of lifting state up in React.": ["parent", "component", "props", "shared", "state", "single", "source"],
    "Explain how asynchronous operations work in Node.js, mentioning the event loop.": ["non-blocking", "callback", "queue", "asynchronous", "event", "loop", "single-threaded"],
};
// --- END MOCK DATA ---


app.get('/api/test', (req, res) => {
  res.json({ message: 'Successfully connected!' });
});

app.get('/api/questions', (req, res) => {
    res.json(questions);
});

// --- FULLY ROBUST SCORING FUNCTION ---
const calculateScore = (qaPairs) => {
    let totalScore = 0;
    if (!qaPairs || !Array.isArray(qaPairs) || qaPairs.length === 0) {
      return 5;
    }
    let scorableQuestions = 0;
    qaPairs.forEach(pair => {
        if (!pair || typeof pair.question !== 'string') {
            return;
        }
        const questionKeywords = keywords[pair.question] || [];
        if (questionKeywords.length === 0) {
            return;
        }
        scorableQuestions++;
        let matches = 0;
        const answerText = typeof pair.answer === 'string' ? pair.answer.toLowerCase() : '';
        questionKeywords.forEach(keyword => {
            if (answerText.includes(keyword)) {
                matches++;
            }
        });
        totalScore += (matches / questionKeywords.length) * 100;
    });
    if (scorableQuestions === 0) {
      return 5;
    }
    return Math.round(totalScore / scorableQuestions);
};

// Endpoint to evaluate answers
app.post('/api/evaluate', (req, res) => {
  try {
    console.log('\n--- Evaluation Request Received ---');
    // ADDED: Log the entire raw request body to see exactly what's arriving
    console.log('Request Body:', JSON.stringify(req.body, null, 2));

    const { answers, ...candidate } = req.body;
    
    console.log('Extracted Candidate:', candidate);
    console.log('Extracted Answers:', answers);
    
    const score = calculateScore(answers);
    console.log(`Calculated Score: ${score}`);
  
    const summary = `The candidate demonstrated ${
      score > 85 ? 'a strong' : score > 70 ? 'a good' : 'a basic'
    } understanding of the topics. Their score reflects their ability to recall key concepts.`;
    
    const completedAt = new Date().toISOString();
  
    const finalRecord = {
      ...candidate,
      answers,
      score,
      summary,
      completedAt
    };

    console.log('Evaluation Result:', finalRecord);
    console.log('-------------------------------------\n');
  
    res.json(finalRecord);

  } catch (error) {
    // ADDED: More detailed error logging if the server crashes
    console.error("!!! SERVER CRASH DURING EVALUATION !!!");
    console.error("Error Message:", error.message);
    console.error("Error Stack:", error.stack);
    res.status(500).json({ error: "An internal server error occurred during evaluation." });
  }
});


app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

