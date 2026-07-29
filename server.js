const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;
const filePath = path.join(__dirname, "books.json");

function readBooks(callback) {
    fs.readFile(filePath, "utf8", (err, data) => {
        if (err) return callback(err);

        try {
            callback(null, JSON.parse(data || "[]"));
        } catch {
            callback("Invalid JSON");
        }
    });
}

function saveBooks(books, callback) {
    fs.writeFile(filePath, JSON.stringify(books, null, 2), callback);
}

const server = http.createServer((req, res) => {

    if (req.method === "GET" && req.url === "/books") {

        readBooks((err, books) => {
            if (err) {
                res.writeHead(500, {"Content-Type":"application/json"});
                return res.end(JSON.stringify({message:"Server Error"}));
            }

            res.writeHead(200, {"Content-Type":"application/json"});
            res.end(JSON.stringify(books));
        });

    }

    else if (req.method === "POST" && req.url === "/books") {

        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", () => {

            try {

                const newBook = JSON.parse(body);

                readBooks((err, books) => {

                    if (err) {
                        res.writeHead(500, {"Content-Type":"application/json"});
                        return res.end(JSON.stringify({message:"Server Error"}));
                    }

                    const id =
                        books.length > 0
                            ? books[books.length - 1].id + 1
                            : 1;

                    newBook.id = id;

                    books.push(newBook);

                    saveBooks(books, err => {

                        if (err) {
                            res.writeHead(500, {"Content-Type":"application/json"});
                            return res.end(JSON.stringify({message:"Server Error"}));
                        }

                        res.writeHead(201, {"Content-Type":"application/json"});
                        res.end(JSON.stringify(newBook));

                    });

                });

            } catch {

                res.writeHead(400, {"Content-Type":"application/json"});
                res.end(JSON.stringify({message:"Invalid JSON"}));

            }

        });

    }

    else if (req.method === "DELETE" && req.url.startsWith("/books/")) {

        const id = parseInt(req.url.split("/")[2]);

        readBooks((err, books) => {

            if (err) {
                res.writeHead(500, {"Content-Type":"application/json"});
                return res.end(JSON.stringify({message:"Server Error"}));
            }

            const index = books.findIndex(book => book.id === id);

            if (index === -1) {
                res.writeHead(404, {"Content-Type":"application/json"});
                return res.end(JSON.stringify({message:"Book Not Found"}));
            }

            books.splice(index, 1);

            saveBooks(books, err => {

                if (err) {
                    res.writeHead(500, {"Content-Type":"application/json"});
                    return res.end(JSON.stringify({message:"Server Error"}));
                }

                res.writeHead(200, {"Content-Type":"application/json"});
                res.end(JSON.stringify({message:"Book Deleted"}));

            });

        });

    }

    else {

        res.writeHead(404, {"Content-Type":"application/json"});
        res.end(JSON.stringify({message:"Route Not Found"}));

    }

});

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT} `);
});