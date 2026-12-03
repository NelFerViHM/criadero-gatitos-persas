import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { db } from "./src/config/firebase.js";
import gatitoRoutes from "./src/routes/gatitoRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";
import reservaRoutes from "./src/routes/reservaRoutes.js";
import reproductorRoutes from "./src/routes/reproductorRoutes.js";
import galeriaRoutes from "./src/routes/galeriaRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.use("/api/gatitos", gatitoRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/reservas", reservaRoutes);
app.use("/api/reproductores", reproductorRoutes);
app.use("/api/galeria", galeriaRoutes);

app.get("/api/health", (req, res) => {
    res.json({
        ok: true,
        mensaje: "API del Criadero de Gatitos Persas funcionando",
        firestoreConectado: Boolean(db),
    });
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
