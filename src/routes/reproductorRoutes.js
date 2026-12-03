import { Router } from "express";
import {
    listarReproductores,
    crearReproductor,
    actualizarReproductor,
    eliminarReproductor,
} from "../controllers/reproductorController.js";
import { upload } from "../middlewares/uploadMiddleware.js";
import { verificarToken } from "../middlewares/authMiddleware.js";

const router = Router();

// Público: los visitantes pueden conocer a Los Papás
router.get("/", listarReproductores);

// Protegido: solo Nelson y Edit agregan, modifican (ej. "En descanso") o borran
router.post("/", verificarToken, upload.array("fotos", 10), crearReproductor);
router.put("/:id", verificarToken, upload.array("fotos", 10), actualizarReproductor);
router.delete("/:id", verificarToken, eliminarReproductor);

export default router;
