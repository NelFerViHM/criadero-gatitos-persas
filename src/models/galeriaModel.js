import { db } from "../config/firebase.js";
import { collection, getDocs, addDoc, deleteDoc, doc } from "firebase/firestore";

const galeriaCollection = collection(db, "galeria");

export const obtenerFotosGaleria = async () => {
    const snapshot = await getDocs(galeriaCollection);
    return snapshot.docs.map((documento) => ({
        id: documento.id,
        ...documento.data(),
    }));
};

export const agregarFotoGaleria = async (datos) => {
    const nuevaFoto = {
        titulo: datos.titulo || "Momentos en Maison Persa",
        imagenUrl: datos.imagenUrl,
        creadoEn: new Date().toISOString(),
    };

    const docRef = await addDoc(galeriaCollection, nuevaFoto);
    return { id: docRef.id, ...nuevaFoto };
};

export const eliminarFotoGaleria = async (id) => {
    const docRef = doc(db, "galeria", id);
    await deleteDoc(docRef);
    return true;
};
