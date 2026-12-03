import { db } from "../config/firebase.js";
import {
    collection,
    getDocs,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
} from "firebase/firestore";

const reproductoresCollection = collection(db, "reproductores");

export const obtenerTodosLosReproductores = async () => {
    const snapshot = await getDocs(reproductoresCollection);
    return snapshot.docs.map((documento) => ({
        id: documento.id,
        ...documento.data(),
    }));
};

export const crearNuevoReproductor = async (datos) => {
    const listaImagenes = datos.imagenes || (datos.imagenUrl ? [datos.imagenUrl] : []);
    const nuevoReproductor = {
        nombre: datos.nombre,
        rol: datos.rol || "Hembra Reproductora",
        color: datos.color || "",
        variedad: datos.variedad || "Persa Tradicional",
        pedigree: datos.pedigree || "No",
        caracter: datos.caracter || "",
        descripcion: datos.descripcion || "",
        estado: datos.estado || "Activo",
        imagenUrl: listaImagenes[0] || "",
        imagenes: listaImagenes,
        creadoEn: new Date().toISOString(),
    };

    const docRef = await addDoc(reproductoresCollection, nuevoReproductor);
    return { id: docRef.id, ...nuevoReproductor };
};
export const actualizarReproductorPorId = async (id, datosActualizados) => {
    const docRef = doc(db, "reproductores", id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;

    await updateDoc(docRef, datosActualizados);
    return { id, ...docSnap.data(), ...datosActualizados };
};

export const eliminarReproductorPorId = async (id) => {
    const docRef = doc(db, "reproductores", id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return false;

    await deleteDoc(docRef);
    return true;
};
