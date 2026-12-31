
const express = require("express");
const multer = require("multer");

const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

const router = express.Router();

// Multer Configuration
// Memory storage avoids writing uploaded files
// to Vercel's read-only filesystem.
const upload = multer({
  storage: multer.memoryStorage(),

  // Maximum image size: 5 MB
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },

  // Allowed image types
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      return cb(null, true);
    }

    const error = new Error(
      "Only JPG, PNG and WEBP images are allowed."
    );

    error.statusCode = 400;

    return cb(error);
  },
});

// Handle Multer Errors
const uploadImage = (req, res, next) => {
  upload.single("image")(req, res, (error) => {
    if (error) {
      if (error instanceof multer.MulterError) {
        error.statusCode = 400;

        if (error.code === "LIMIT_FILE_SIZE") {
          error.message = "Image size cannot exceed 5 MB.";
        } else {
          error.message = "Invalid image upload.";
        }
      }

      return next(error);
    }

    next();
  });
};

// Public Routes
router.route("/").get(getProducts);

router.route("/:id").get(getProductById);

// Admin Protected Routes
router
  .route("/")
  .post(protect, admin, uploadImage, createProduct);

router
  .route("/:id")
  .put(protect, admin, uploadImage, updateProduct)
  .delete(protect, admin, deleteProduct);

module.exports = router;
