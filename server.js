
const express = require("express");
const crypto = require("crypto");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

const users = new Map();

function today() {
    return new Date().toISOString().slice(0, 10);
}

// Register user
app.post("/api/register", (req, res) => {
    const { username } = req.body;

    if (!username || username.trim().length < 3) {
        return res.status(400).json({
            error: "Enter at least 3 characters."
        });
    }

    const id = crypto.randomUUID();

    users.set(id, {
        username: username.trim(),
        points: 0,
        dailyPoints: 0,
        gamesPlayed: 0,
        date: today()
    });

    res.json({
        id,
        username,
        points: 0
    });
});

// Get dashboard information
app.get("/api/status/:id", (req, res) => {
    const user = users.get(req.params.id);

    if (!user) {
        return res.status(404).json({
            error: "User not found."
        });
    }

    if (user.date !== today()) {
        user.date = today();
        user.dailyPoints = 0;
    }

    res.json(user);
});

// Play guessing game
app.post("/api/play", (req, res) => {
    const { id, guess } = req.body;
    const user = users.get(id);

    if (!user) {
        return res.status(404).json({
            error: "Register first."
        });
    }

    if (!Number.isInteger(guess) || guess < 1 || guess > 5) {
        return res.status(400).json({
            error: "Choose a number from 1 to 5."
        });
    }

    if (user.date !== today()) {
        user.date = today();
        user.dailyPoints = 0;
    }

    if (user.dailyPoints >= 300) {
        return res.json({
            message: "Daily points limit reached."
        });
    }

    const answer = Math.floor(Math.random() * 5) + 1;
    const won = guess === answer;

    const reward = won
        ? Math.min(30, 300 - user.dailyPoints)
        : 0;

    user.points += reward;
    user.dailyPoints += reward;
    user.gamesPlayed++;

    res.json({
        won,
        answer,
        reward,
        points: user.points,
        dailyPoints: user.dailyPoints,
        gamesPlayed: user.gamesPlayed,
        message: won
            ? `You earned ${reward} points!`
            : "Try again!"
    });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`MIRACO running on port ${PORT}`);
});s
