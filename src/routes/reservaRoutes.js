import { Router } from "express";
import { listarReservas, crearReserva, eliminarReserva } from "../controllers/reservaController.js";
import { verificarToken } from "../middlewares/authMiddleware.js";

const router = Router();

router.post("/", crearReserva); // Público: cualquier interesado puede solicitar reserva
router.get("/", verificarToken, listarReservas); // Privado: solo Nelson y Edit
router.delete("/:id", verificarToken, eliminarReserva); // Privado: solo Nelson y Edit

export default router;
