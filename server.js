
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const messages = [];
const users = new Map();

app.get("/", (req, res) => {
  res.send("NOVA Server is running!");
});

app.get("/status", (req, res) => {
  res.json({
    app: "NOVA",
    status: "online"
  });
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join", (name) => {
    if (typeof name !== "string") return;

    const safeName = name.trim().slice(0, 30);
    if (!safeName) return;

    users.set(socket.id, safeName);

    socket.emit("chat_history", messages);
    io.emit("user_list", Array.from(users.values()));
  });

  socket.on("send_message", (text) => {
    const name = users.get(socket.id);

    if (!name || typeof text !== "string") return;

    const message = {
      id: Date.now() + Math.random(),
      name,
      text: text.trim().slice(0, 2000),
      time: new Date().toLocaleTimeString("fa-IR", {
        hour: "2-digit",
        minute: "2-digit"
      })
    };

    if (!message.text) return;

    messages.push(message);

    if (messages.length > 100) {
      messages.shift();
    }

    io.emit("new_message", message);
  });

  socket.on("disconnect", () => {
    users.delete(socket.id);
    io.emit("user_list", Array.from(users.values()));
    console.log("User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log("NOVA running on port " + PORT);
});
