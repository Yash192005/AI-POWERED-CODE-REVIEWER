const express = require('express');
const cors = require('cors');
const aiRoutes = require("./Routes/ai.routes"); // Ensure the folder name 'routes' matches your actual folder case
const app = express();



app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Hello World!');
});




// FIX: Separated the path from the route variable
app.use("/ai", aiRoutes); 

module.exports = app;