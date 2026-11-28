
const express = require("express");
const http = require("http");
const cors = require("cors");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const messages = [];
const users = new Map();

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/status", (req, res) => {
  res.json({ app: "NOVA", status: "online" });
});

io.on("connection", socket => {
  socket.on("join", name => {
    if (typeof name !== "string") return;

    name = name.trim().slice(0, 30);
    if (!name) return;

    users.set(socket.id, name);
    socket.emit("chat_history", messages);
    io.emit("user_list", Array.from(users.values()));
  });

  socket.on("send_message", text => {
    const name = users.get(socket.id);
    if (!name || typeof text !== "string") return;

    text = text.trim().slice(0, 2000);
    if (!text) return;

    const message = {
      id: Date.now() + Math.random(),
      name,
      text,
      time: new Date().toLocaleTimeString("fa-IR", {
        hour: "2-digit",
        minute: "2-digit"
      })
    };

    messages.push(message);
    if (messages.length > 100) messages.shift();

    io.emit("new_message", message);
  });

  socket.on("disconnect", () => {
    users.delete(socket.id);
    io.emit("user_list", Array.from(users.values()));
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log("NOVA running on port " + PORT);
});
