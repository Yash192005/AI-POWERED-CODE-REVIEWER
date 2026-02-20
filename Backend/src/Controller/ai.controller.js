const aiservice = require("../Services/ai.service");

module.exports.getReview = async (req, res) => {
    // FIX: Change 'prompt' to 'code' to match your fetch request
    const code = req.body.code; 

    if (!code) {
        // Change the error message to be more specific
        return res.status(400).json({ error: 'Code snippet is required' });
    }
        
    try {
        const response = await aiservice(code);
        res.send(response);
    } catch (error) {
        console.error("Controller Error:", error);
        res.status(500).send("AI Service Error");
    }
};