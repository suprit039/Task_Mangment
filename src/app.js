const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth.routes");
const app = express();
const taskRoutes = require("./routes/task.route");
const errorHandler = require("./middlewares/error.middleware");

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
// test route
app.get("/", (req, res) => {
  res.send("API is running...");
});
app.use("/api/tasks", taskRoutes);

// Catch 404 and forward to error handler
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// Global Error Handler
app.use(errorHandler);

module.exports = app;