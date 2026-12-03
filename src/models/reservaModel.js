import { db } from "../config/firebase.js";
import { collection, getDocs, addDoc, deleteDoc, doc } from "firebase/firestore";

const reservasCollection = collection(db, "reservas");

export const obtenerTodasLasReservas = async () => {
    const snapshot = await getDocs(reservasCollection);
    return snapshot.docs.map((documento) => ({
        id: documento.id,
        ...documento.data(),
    }));
};

export const crearNuevaReserva = async (datos) => {
    const nuevaReserva = {
        nombreCliente: datos.nombreCliente,
        email: datos.email,
        telefono: datos.telefono,
        gatitoInteres: datos.gatitoInteres || "Consulta general",
        mensaje: datos.mensaje || "",
        fecha: new Date().toISOString(),
    };

    const docRef = await addDoc(reservasCollection, nuevaReserva);
    return { id: docRef.id, ...nuevaReserva };
};

export const eliminarReservaPorId = async (id) => {
    const docRef = doc(db, "reservas", id);
    await deleteDoc(docRef);
    return true;
};
