import verifyToken from "../middlewares/jwtMiddleWare.ts";
import express from "express";
import { createBlog, deleteBlog, getAllBlogs, getBlogById, updateBlog } from "../controllers/blogController.ts";
import upload from "../middlewares/multer.ts";


const router = express.Router();

router.use(verifyToken);

router.post("/create", upload.single("image"),  createBlog);
router.get("/", getAllBlogs);
router.get("/:id", getBlogById);
router.put("/update/:id", upload.single("image"), updateBlog);
router.delete("/delete/:id", deleteBlog);

export default router;