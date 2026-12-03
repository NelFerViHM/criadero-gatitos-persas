import * as GatitoModel from "../models/gatitoModel.js";
import cloudinary from "../config/cloudinary.js";

const subirImagenACloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: "criadero-persas" },
            (error, result) => {
                if (error) reject(error);
                else resolve(result.secure_url);
            }
        );
        stream.end(buffer);
    });
};

export const listarGatitos = async (req, res) => {
    try {
        const gatitos = await GatitoModel.obtenerTodosLosGatitos();
        res.status(200).json(gatitos);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener los gatitos", detalle: error.message });
    }
};

export const obtenerGatito = async (req, res) => {
    try {
        const gatito = await GatitoModel.obtenerGatitoPorId(req.params.id);
        if (!gatito) {
            return res.status(404).json({ error: "Gatito no encontrado" });
        }
        res.status(200).json(gatito);
    } catch (error) {
        res.status(500).json({ error: "Error al buscar el gatito", detalle: error.message });
    }
};

export const crearGatito = async (req, res) => {
    try {
        const { nombre, color, sexo } = req.body;
        if (!nombre || !color || !sexo) {
            return res.status(400).json({ error: "Nombre, color y sexo son obligatorios" });
        }

        let imagenes = [];
        if (req.files && req.files.length > 0) {
            imagenes = await Promise.all(
                req.files.map((archivo) => subirImagenACloudinary(archivo.buffer))
            );
        } else if (req.body.imagenUrl) {
            imagenes = [req.body.imagenUrl];
        }

        const nuevoGatito = await GatitoModel.crearNuevoGatito({
            ...req.body,
            imagenUrl: imagenes[0] || "",
            imagenes,
        });

        res.status(201).json(nuevoGatito);
    } catch (error) {
        res.status(500).json({ error: "Error al registrar el gatito", detalle: error.message });
    }
};

export const actualizarGatito = async (req, res) => {
    try {
        const datosActualizar = { ...req.body };
        if (req.files && req.files.length > 0) {
            const nuevasImagenes = await Promise.all(
                req.files.map((archivo) => subirImagenACloudinary(archivo.buffer))
            );
            datosActualizar.imagenUrl = nuevasImagenes[0];
            datosActualizar.imagenes = nuevasImagenes;
        }

        const actualizado = await GatitoModel.actualizarGatitoPorId(req.params.id, datosActualizar);
        if (!actualizado) {
            return res.status(404).json({ error: "Gatito no encontrado para actualizar" });
        }
        res.status(200).json(actualizado);
    } catch (error) {
        res.status(500).json({ error: "Error al actualizar el gatito", detalle: error.message });
    }
};


export const eliminarGatito = async (req, res) => {
    try {
        const eliminado = await GatitoModel.eliminarGatitoPorId(req.params.id);
        if (!eliminado) {
            return res.status(404).json({ error: "Gatito no encontrado para eliminar" });
        }
        res.status(200).json({ mensaje: "Gatito eliminado correctamente" });
    } catch (error) {
        res.status(500).json({ error: "Error al eliminar el gatito", detalle: error.message });
    }
};
