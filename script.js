
let userId = localStorage.getItem("miracoUser");

async function registerUser() {
    const username = document.getElementById("username").value.trim();

    if (username.length < 3) {
        alert("Enter at least 3 characters.");
        return;
    }

    try {
        const response = await fetch("/api/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username })
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.error);

        userId = data.id;
        localStorage.setItem("miracoUser", userId);

        document.getElementById("registerMessage").textContent =
            "Registration successful!";

        updateDashboard();

    } catch (error) {
        alert(error.message);
    }
}

async function updateDashboard() {
    if (!userId) return;

    try {
        const response = await fetch(`/api/status/${userId}`);

        if (!response.ok) {
            localStorage.removeItem("miracoUser");
            userId = null;
            return;
        }

        const user = await response.json();

        document.getElementById("totalPoints").textContent = user.points;
        document.getElementById("dailyPoints").textContent =
            `${user.dailyPoints} / 300`;
        document.getElementById("gamesPlayed").textContent =
            user.gamesPlayed;
        document.getElementById("welcome").textContent =
            `Welcome, ${user.username}!`;

    } catch (error) {
        console.error(error);
    }
}

async function playGame() {
    if (!userId) {
        alert("Please register first.");
        return;
    }

    const guess = Number(document.getElementById("guess").value);

    if (!Number.isInteger(guess) || guess < 1 || guess > 5) {
        alert("Choose a number from 1 to 5.");
        return;
    }

    try {
        const response = await fetch("/api/play", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ id: userId, guess })
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.error);

        document.getElementById("gameMessage").textContent =
            `${data.message} Correct number: ${data.answer ?? "N/A"}`;

        updateDashboard();

    } catch (error) {
        alert(error.message);
    }
}

updateDashboard();
