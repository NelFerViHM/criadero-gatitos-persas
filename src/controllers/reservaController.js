import * as ReservaModel from "../models/reservaModel.js";

export const listarReservas = async (req, res) => {
    try {
        const reservas = await ReservaModel.obtenerTodasLasReservas();
        res.status(200).json(reservas);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener reservas", detalle: error.message });
    }
};

export const crearReserva = async (req, res) => {
    try {
        const { nombreCliente, email, telefono } = req.body;
        if (!nombreCliente || !email || !telefono) {
            return res.status(400).json({ error: "Nombre, email y teléfono son obligatorios" });
        }
        const nueva = await ReservaModel.crearNuevaReserva(req.body);
        res.status(201).json(nueva);
    } catch (error) {
        res.status(500).json({ error: "Error al enviar la reserva", detalle: error.message });
    }
};

export const eliminarReserva = async (req, res) => {
    try {
        await ReservaModel.eliminarReservaPorId(req.params.id);
        res.status(200).json({ mensaje: "Reserva eliminada" });
    } catch (error) {
        res.status(500).json({ error: "Error al eliminar la reserva", detalle: error.message });
    }
};
