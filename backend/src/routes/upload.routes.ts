import {
  Router,
} from "express";

import {
  authenticate,
} from "../middleware/auth.middleware";

import {
  requireAdmin,
} from "../middleware/admin.middleware";

import {
  upload,
} from "../middleware/upload.middleware";
import multer from "multer";

import {
  uploadImageController,
  listImagesController,
  updateImageDetailsController,
  deleteImageController,
  trashGalleryImageController,
} from "../controllers/upload.controller";

const router =
  Router();

/* =========================================================
   MEDIA LIBRARY
========================================================= */

router.get(
  "/images",
  authenticate,
  requireAdmin,
  listImagesController
);

/* =========================================================
   UPLOAD
========================================================= */

router.post(
  "/image",
  authenticate,
  requireAdmin,
  upload.single("image"),
  uploadImageController
);

router.use((error: unknown, _req: import("express").Request, res: import("express").Response, next: import("express").NextFunction) => {
  if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ success: false, message: "Image is too large for the server upload limit. Choose a smaller image and try again." });
  }
  return next(error);
});

router.patch(
  "/image",
  authenticate,
  requireAdmin,
  updateImageDetailsController
);

// Only the Gallery admin uses this soft-delete route. Other upload APIs are unchanged.
router.post("/image/trash", authenticate, requireAdmin, trashGalleryImageController);

/* =========================================================
   DELETE
========================================================= */

router.delete(
  "/image",
  authenticate,
  requireAdmin,
  deleteImageController
);

export default router;
