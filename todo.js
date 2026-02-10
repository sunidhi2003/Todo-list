

const fs = require("fs");
const express = require("express");

const app = express();
app.use(express.json());

const PORT = 3000;
const FILE_NAME = "tasks.json";

// ---------- Helper Functions ----------
if (!fs.existsSync(FILE_NAME)) {
  fs.writeFileSync(FILE_NAME, JSON.stringify([]));
}

function readTasks() {
  return JSON.parse(fs.readFileSync(FILE_NAME));
}

function writeTasks(tasks) {
  fs.writeFileSync(FILE_NAME, JSON.stringify(tasks, null, 2));
}

// ---------- CLI PART ----------
const args = process.argv.slice(2);
const command = args[0];

if (command) {
  const tasks = readTasks();

  if (command === "add") {
    const title = args[1];
    if (!title) return console.log("❌ Provide task title");

    tasks.push({ id: Date.now(), title, status: "pending" });
    writeTasks(tasks);
    console.log("✅ Task added");
  }

  else if (command === "list") {
    console.table(tasks);
  }

  else if (command === "done") {
    const id = Number(args[1]);
    const task = tasks.find(t => t.id === id);
    if (!task) return console.log("❌ Task not found");

    task.status = "done";
    writeTasks(tasks);
    console.log("✅ Task marked done");
  }

  else if (command === "delete") {
    const id = Number(args[1]);
    const newTasks = tasks.filter(t => t.id !== id);
    writeTasks(newTasks);
    console.log("🗑 Task deleted");
  }

  return; // IMPORTANT: stop here if CLI used
}

// ---------- API PART ----------

// Get all tasks
app.get("/tasks", (req, res) => {
  res.json(readTasks());
});

// Add task
app.post("/tasks", (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: "Title required" });

  const tasks = readTasks();
  const newTask = { id: Date.now(), title, status: "pending" };
  tasks.push(newTask);
  writeTasks(tasks);

  res.status(201).json(newTask);
});

// Update status
app.put("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;

  const tasks = readTasks();
  const task = tasks.find(t => t.id === id);

  if (!task) return res.status(404).json({ error: "Task not found" });

  task.status = status;
  writeTasks(tasks);

  res.json(task);
});

// Delete task
app.delete("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const tasks = readTasks().filter(t => t.id !== id);
  writeTasks(tasks);

  res.json({ message: "Task deleted" });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 API running at http://localhost:${PORT}`);
});
