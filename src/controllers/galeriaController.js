import * as GaleriaModel from "../models/galeriaModel.js";
import cloudinary from "../config/cloudinary.js";

const subirImagenACloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: "criadero-persas-galeria" },
            (error, result) => {
                if (error) reject(error);
                else resolve(result.secure_url);
            }
        );
        stream.end(buffer);
    });
};

export const listarGaleria = async (req, res) => {
    try {
        const fotos = await GaleriaModel.obtenerFotosGaleria();
        res.status(200).json(fotos);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener la galería", detalle: error.message });
    }
};

export const subirFotoGaleria = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "Tenés que seleccionar una imagen" });
        }
        const imagenUrl = await subirImagenACloudinary(req.file.buffer);
        const nueva = await GaleriaModel.agregarFotoGaleria({
            titulo: req.body.titulo || "Momentos en Maison Persa",
            imagenUrl,
        });
        res.status(201).json(nueva);
    } catch (error) {
        res.status(500).json({ error: "Error al subir foto a la galería", detalle: error.message });
    }
};

export const borrarFotoGaleria = async (req, res) => {
    try {
        await GaleriaModel.eliminarFotoGaleria(req.params.id);
        res.status(200).json({ mensaje: "Foto eliminada de la galería" });
    } catch (error) {
        res.status(500).json({ error: "Error al eliminar la foto", detalle: error.message });
    }
};
