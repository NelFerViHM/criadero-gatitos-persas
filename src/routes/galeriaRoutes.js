import { Router } from "express";
import { listarGaleria, subirFotoGaleria, borrarFotoGaleria } from "../controllers/galeriaController.js";
import { upload } from "../middlewares/uploadMiddleware.js";
import { verificarToken } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/", listarGaleria);
router.post("/", verificarToken, upload.array("fotos", 15), subirFotoGaleria);
router.delete("/:id", verificarToken, borrarFotoGaleria);

export default router;
