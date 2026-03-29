const Task = require("../models/task.model");

const createTask = async (req, res, next) => {
  try {
    const { title, description, dueDate, status } = req.body;

    // validation
    if (!title) {
      const error = new Error("Title is required");
      error.statusCode = 400;
      return next(error);
    }

    // create task
    const task = await Task.create({
      title,
      description,
      dueDate,
      status,
      userId: Number(req.user.id), // Ensure it's stored as Number
    });

    res.status(201).json({
      message: "Task created successfully",
      task,
    });

  } catch (error) {
    next(error);
  }
};

const getAllTasks = async (req, res, next) => {
  try {
    // get tasks only for logged-in user
    const tasks = await Task.find({
      userId: Number(req.user.id),
    });

    res.json({
      count: tasks.length,
      tasks,
    });

  } catch (error) {
    next(error);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const taskId = req.params.id;

    const task = await Task.findById(taskId);

    // 1. Task not found
    if (!task) {
      const error = new Error("Task not found");
      error.statusCode = 404;
      return next(error);
    }

    // 2. Ownership check
    if (task.userId !== Number(req.user.id)) {
      const error = new Error("Access denied");
      error.statusCode = 403;
      return next(error);
    }

    res.json(task);

  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const taskId = req.params.id;

    const task = await Task.findById(taskId);

    // 1. Check if task exists
    if (!task) {
      const error = new Error("Task not found");
      error.statusCode = 404;
      return next(error);
    }

    // 2. Ownership check
    if (task.userId !== Number(req.user.id)) {
      const error = new Error("Access denied");
      error.statusCode = 403;
      return next(error);
    }

    // 3. Update only provided fields
    const { title, description, dueDate, status } = req.body;

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (status !== undefined) task.status = status;

    await task.save();

    res.json({
      message: "Task updated successfully",
      task,
    });

  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const taskId = req.params.id;

    const task = await Task.findById(taskId);

    // 1. Check if task exists
    if (!task) {
      const error = new Error("Task not found");
      error.statusCode = 404;
      return next(error);
    }

    // 2. Ownership check
    if (task.userId !== Number(req.user.id)) {
      const error = new Error("Access denied");
      error.statusCode = 403;
      return next(error);
    }

    await task.deleteOne();

    res.json({
      message: "Task deleted successfully",
    });

  } catch (error) {
    next(error);
  }
};

module.exports = { createTask, getAllTasks, getTaskById, updateTask, deleteTask };