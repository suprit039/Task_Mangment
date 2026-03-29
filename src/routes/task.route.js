const express = require("express");
const router = express.Router();

const { createTask, getAllTasks, getTaskById, updateTask, deleteTask } = require("../controllers/task.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { body } = require("express-validator");
const validate = require("../middlewares/validate.middleware");
// protected route
router.post(
  "/",
  authMiddleware,
  [
    body("title").notEmpty().withMessage("Title is required"),
    body("status")
      .optional()
      .isIn(["pending", "completed"])
      .withMessage("Invalid status"),
    body("dueDate")
      .optional()
      .isISO8601()
      .withMessage("Invalid due date format"),
  ],
  validate,
  createTask
);
router.get("/", authMiddleware, getAllTasks);
router.get("/:id", authMiddleware, getTaskById);

router.patch(
  "/:id",
  authMiddleware,
  [
    body("title").optional().notEmpty(),
    body("status").optional().isIn(["pending", "completed"]),
    body("dueDate").optional().isISO8601().withMessage("Invalid due date format"),
  ],
  validate,
  updateTask
);
router.delete("/:id", authMiddleware, deleteTask);
module.exports = router;