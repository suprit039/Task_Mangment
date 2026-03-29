const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/auth.middleware");
const { registerUser,loginUser } = require("../controllers/auth.controller");
const { body } = require("express-validator");
const validate = require("../middlewares/validate.middleware");


router.get("/profile", authMiddleware, (req, res) => {
  res.json({
    message: "Profile fetched successfully",
    user: req.user,
  });
});
router.post(
  "/register",
  [
    body("email").isEmail().withMessage("Valid email required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
  ],
  validate,
  registerUser
);
router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Valid email required"),
    body("password").notEmpty().withMessage("Password required"),
  ],
  validate,
  loginUser
);
module.exports = router;