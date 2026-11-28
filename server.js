const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

const io = new Server(server, {
  cors: { origin: "*" }
});

app.get("/", (req, res) => {
  res.send("NOVA Server is running!");
});

app.get("/status", (req, res) => {
  res.json({ app: "NOVA", status: "online" });
});

io.on("connection", socket => {
  console.log("User connected:", socket.id);

  socket.on("login", username => {
    if (!username) return;
    socket.join(username);
    socket.emit("connected", { success: true });
  });

  socket.on("send_message", data => {
    if (!data?.from || !data?.to || !data?.text) return;

    const message = {
      from: data.from,
      to: data.to,
      text: data.text,
      time: new Date().toISOString()
    };

    io.to(data.to).emit("new_message", message);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, "0.0.0.0", () => {
  console.log("NOVA server running on port " + PORT);
});
