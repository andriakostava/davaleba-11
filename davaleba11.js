const fs = require("fs");
const path = require("path");
const http = require("http");
const url = require("url");

/* =========================
   TASK 1 - TXT READER
========================= */

const vowels = ["a", "e", "i", "o", "u"];

function countWordsAndVowels(folderPath) {
    let totalWords = 0;
    let totalVowels = 0;

    function recursiveRead(currentPath) {
        const items = fs.readdirSync(currentPath);

        items.forEach(item => {
            const fullPath = path.join(currentPath, item);
            const stat = fs.statSync(fullPath);

            if (stat.isDirectory()) {
                recursiveRead(fullPath);
            } else if (path.extname(item) === ".txt") {
                const content = fs.readFileSync(fullPath, "utf8");

                const words = content
                    .trim()
                    .split(/\s+/)
                    .filter(Boolean);

                totalWords += words.length;

                for (let char of content.toLowerCase()) {
                    if (vowels.includes(char)) {
                        totalVowels++;
                    }
                }
            }
        });
    }

    recursiveRead(folderPath);

    console.log("Total words:", totalWords);
    console.log("Total vowels:", totalVowels);
}

// Run task 1
countWordsAndVowels("./Task12");

/* =========================
   TASK 2 - SERVER
========================= */

// If players.json doesn't exist, create it
if (!fs.existsSync("./players.json")) {
    fs.writeFileSync(
        "./players.json",
        JSON.stringify([
            {
                id: 1,
                name: "Khvicha Kvaratskhelia",
                nation: "georgia",
                club: "PSG"
            },
            {
                id: 2,
                name: "Jamal Musiala",
                nation: "germany",
                club: "Bayern"
            }
        ], null, 2)
    );
}

function getPlayers() {
    return JSON.parse(fs.readFileSync("./players.json", "utf8"));
}

function savePlayers(players) {
    fs.writeFileSync(
        "./players.json",
        JSON.stringify(players, null, 2)
    );
}

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const query = parsedUrl.query;

    res.setHeader("Content-Type", "application/json");

    // GET /about
    if (req.method === "GET" && pathname === "/about") {
        return res.end(JSON.stringify({
            name: "Andria",
            surname: "Kostava",
            hobby: "Programming"
        }));
    }

    // GET /players
    if (req.method === "GET" && pathname === "/players") {
        let players = getPlayers();

        if (query.nation) {
            players = players.filter(
                player =>
                    player.nation.toLowerCase() ===
                    query.nation.toLowerCase()
            );
        }

        return res.end(JSON.stringify(players));
    }

    // POST /players
    if (req.method === "POST" && pathname === "/players") {
        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", () => {
            const player = JSON.parse(body);

            if (!player.name || !player.nation || !player.club) {
                res.statusCode = 400;
                return res.end(JSON.stringify({
                    error: "Invalid data"
                }));
            }

            const players = getPlayers();
            player.id = players.length + 1;
            players.push(player);
            savePlayers(players);

            res.end(JSON.stringify(player));
        });

        return;
    }

    // DELETE /players/:id
    if (
        req.method === "DELETE" &&
        pathname.startsWith("/players/")
    ) {
        const id = Number(pathname.split("/")[2]);

        let players = getPlayers();
        players = players.filter(player => player.id !== id);
        savePlayers(players);

        return res.end(JSON.stringify({
            message: "Deleted successfully"
        }));
    }

    res.statusCode = 404;
    res.end(JSON.stringify({
        error: "Route not found"
    }));
});

server.listen(3000, () => {
    console.log("Server started on port 3000");
});