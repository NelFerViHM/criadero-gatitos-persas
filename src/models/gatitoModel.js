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

const gatitosCollection = collection(db, "gatitos");

export const obtenerTodosLosGatitos = async () => {
    const snapshot = await getDocs(gatitosCollection);
    return snapshot.docs.map((documento) => ({
        id: documento.id,
        ...documento.data(),
    }));
};

export const obtenerGatitoPorId = async (id) => {
    const docRef = doc(db, "gatitos", id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return { id: docSnap.id, ...docSnap.data() };
};

export const crearNuevoGatito = async (datosGatito) => {
    const listaImagenes = datosGatito.imagenes || (datosGatito.imagenUrl ? [datosGatito.imagenUrl] : []);
    const nuevoRegistro = {
        nombre: datosGatito.nombre,
        color: datosGatito.color,
        variedad: datosGatito.variedad || "Persa Tradicional",
        sexo: datosGatito.sexo,
        papa: datosGatito.papa || "",
        mama: datosGatito.mama || "",
        fechaNacimiento: datosGatito.fechaNacimiento || "",
        precio: Number(datosGatito.precio) || 0,
        estado: datosGatito.estado || "Disponible",
        imagenUrl: listaImagenes[0] || "",
        imagenes: listaImagenes,
        descripcion: datosGatito.descripcion || "",
        creadoEn: new Date().toISOString(),
    };

    const docRef = await addDoc(gatitosCollection, nuevoRegistro);
    return { id: docRef.id, ...nuevoRegistro };
};

export const actualizarGatitoPorId = async (id, datosActualizados) => {
    const docRef = doc(db, "gatitos", id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;

    await updateDoc(docRef, datosActualizados);
    return { id, ...docSnap.data(), ...datosActualizados };
};

export const eliminarGatitoPorId = async (id) => {
    const docRef = doc(db, "gatitos", id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return false;

    await deleteDoc(docRef);
    return true;
};
