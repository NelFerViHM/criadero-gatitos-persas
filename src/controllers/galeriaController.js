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
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ error: "Tenés que seleccionar al menos una imagen" });
        }

        let titulos = [];
        if (req.body.titulos) {
            titulos = JSON.parse(req.body.titulos);
        }

        const urls = await Promise.all(
            req.files.map((archivo) => subirImagenACloudinary(archivo.buffer))
        );

        const creadas = await Promise.all(
            urls.map((imagenUrl, index) => {
                const tituloIndividual = (titulos[index] && titulos[index].trim())
                    ? titulos[index].trim()
                    : "Momentos en Maison Persa";
                return GaleriaModel.agregarFotoGaleria({ titulo: tituloIndividual, imagenUrl });
            })
        );

        res.status(201).json(creadas);
    } catch (error) {
        res.status(500).json({ error: "Error al subir fotos a la galería", detalle: error.message });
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
