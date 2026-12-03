import * as ReproductorModel from "../models/reproductorModel.js";
import cloudinary from "../config/cloudinary.js";

const subirImagenACloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: "criadero-persas-papas" },
            (error, result) => {
                if (error) reject(error);
                else resolve(result.secure_url);
            }
        );
        stream.end(buffer);
    });
};

export const listarReproductores = async (req, res) => {
    try {
        const lista = await ReproductorModel.obtenerTodosLosReproductores();
        res.status(200).json(lista);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener reproductores", detalle: error.message });
    }
};

export const crearReproductor = async (req, res) => {
    try {
        const { nombre, rol, color } = req.body;
        if (!nombre || !rol || !color) {
            return res.status(400).json({ error: "Nombre, rol y color son obligatorios" });
        }

        let imagenes = [];
        if (req.files && req.files.length > 0) {
            imagenes = await Promise.all(
                req.files.map((archivo) => subirImagenACloudinary(archivo.buffer))
            );
        } else if (req.body.imagenUrl) {
            imagenes = [req.body.imagenUrl];
        }

        const nuevo = await ReproductorModel.crearNuevoReproductor({
            ...req.body,
            imagenUrl: imagenes[0] || "",
            imagenes,
        });
        res.status(201).json(nuevo);
    } catch (error) {
        res.status(500).json({ error: "Error al registrar reproductor", detalle: error.message });
    }
};

export const actualizarReproductor = async (req, res) => {
    try {
        const datosActualizar = { ...req.body };
        if (req.files && req.files.length > 0) {
            const nuevasImagenes = await Promise.all(
                req.files.map((archivo) => subirImagenACloudinary(archivo.buffer))
            );
            datosActualizar.imagenUrl = nuevasImagenes[0];
            datosActualizar.imagenes = nuevasImagenes;
        }

        const actualizado = await ReproductorModel.actualizarReproductorPorId(req.params.id, datosActualizar);
        if (!actualizado) {
            return res.status(404).json({ error: "Reproductor no encontrado" });
        }
        res.status(200).json(actualizado);
    } catch (error) {
        res.status(500).json({ error: "Error al actualizar reproductor", detalle: error.message });
    }
};


export const eliminarReproductor = async (req, res) => {
    try {
        const eliminado = await ReproductorModel.eliminarReproductorPorId(req.params.id);
        if (!eliminado) {
            return res.status(404).json({ error: "Reproductor no encontrado" });
        }
        res.status(200).json({ mensaje: "Reproductor eliminado correctamente" });
    } catch (error) {
        res.status(500).json({ error: "Error al eliminar reproductor", detalle: error.message });
    }
};
