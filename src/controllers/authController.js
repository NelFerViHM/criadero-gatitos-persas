import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

export const loginAdmin = (req, res) => {
    const { email, password } = req.body;

    if (
        email === process.env.ADMIN_USER &&
        password === process.env.ADMIN_PASSWORD
    ) {
        const token = jwt.sign(
            { email, rol: "admin" },
            process.env.JWT_SECRET,
            { expiresIn: "24h" }
        );

        return res.status(200).json({
            mensaje: "Sesión iniciada correctamente",
            token,
        });
    }

    return res.status(401).json({ error: "Credenciales incorrectas" });
};
