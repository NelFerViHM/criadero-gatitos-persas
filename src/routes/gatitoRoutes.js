import { Router } from "express";
import {
    listarGatitos,
    obtenerGatito,
    crearGatito,
    actualizarGatito,
    eliminarGatito,
} from "../controllers/gatitoController.js";
import { upload } from "../middlewares/uploadMiddleware.js";
import { verificarToken } from "../middlewares/authMiddleware.js";

const router = Router();

// Rutas públicas (cualquier visitante ve los gatitos)
router.get("/", listarGatitos);
router.get("/:id", obtenerGatito);

// Rutas protegidas (solo vos y Edit con token JWT)
router.post("/", verificarToken, upload.array("fotos", 10), crearGatito);
router.put("/:id", verificarToken, upload.array("fotos", 10), actualizarGatito);
router.delete("/:id", verificarToken, eliminarGatito);

export default router;
