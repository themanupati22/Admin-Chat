// Connect to backend Socket.IO server deployed on Render
const socket = io("https://chatbackend-20vd.onrender.com");
const botName = "AdminBot";
const chatBox = document.getElementById("chat-box");
let currentBot = "BotA"; // Default target bot

// Register this bot
socket.emit("register", botName);

// Add connection status indicators
socket.on("connect", () => {
  console.log("Connected to server");
  const msg = document.createElement("p");
  msg.classList.add("switch-msg");
  msg.innerHTML = "🟢 Connected to server";
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
});

socket.on("disconnect", () => {
  console.log("Disconnected from server");
  const msg = document.createElement("p");
  msg.classList.add("switch-msg");
  msg.innerHTML = "🔴 Disconnected from server";
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
});

socket.on("delivery:failed", (data) => {
  const msg = document.createElement("p");
  msg.classList.add("switch-msg");
  msg.innerHTML = `❌ Message to ${data.to} failed: ${data.reason}`;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
});

// Listen for incoming messages from bots
socket.on("message", (data) => {
  const msg = document.createElement("p");
  msg.classList.add("them");
  msg.innerHTML = `<b>${data.from}:</b> ${data.text}`;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
});

// Send a message to the selected bot
function sendMessage() {
  const input = document.getElementById("msg");
  const text = input.value.trim();
  if (!text) return;

  const msg = document.createElement("p");
  msg.classList.add("me");
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;

  socket.emit("message", { from: botName, to: currentBot, text });
  input.value = "";
}

// Toggle bot dropdown via plus icon
const plusIcon = document.getElementById("plusIcon");
const dropdown = document.getElementById("botDropdown");

plusIcon.addEventListener("click", () => {
  dropdown.classList.toggle("hidden");
});

// Handle switching bots
function selectBot(bot) {
  currentBot = bot;
  dropdown.classList.add("hidden");

  const msg = document.createElement("p");
  msg.classList.add("switch-msg");
  msg.innerHTML = `🔁 Switched to <b>${bot}</b>`;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// Header menu: toggle and clear chat
const headerIcons = document.getElementById("headerIcons");
const headerDropdown = document.getElementById("headerDropdown");

if (headerIcons && headerDropdown) {
  headerIcons.addEventListener("click", (e) => {
    e.stopPropagation();
    headerDropdown.classList.toggle("hidden");
  });

  // Click outside closes the header dropdown
  document.addEventListener("click", () => {
    if (!headerDropdown.classList.contains("hidden")) {
      headerDropdown.classList.add("hidden");
    }
  });

  // Handle clicks inside header dropdown
  headerDropdown.addEventListener("click", (e) => {
    e.stopPropagation();
    const target = e.target;
    if (target && target.id === "clearChat") {
      const confirmed = confirm("Clear chat history? This cannot be undone.");
      if (confirmed) {
        chatBox.innerHTML = "";
      }
      headerDropdown.classList.add("hidden");
    }
  });
}
