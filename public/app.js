const grillaGatitos = document.getElementById("grilla-gatitos");
const grillaPapas = document.getElementById("grilla-papas");
const grillaGaleria = document.getElementById("grilla-galeria");
const btnAdminNav = document.getElementById("btn-admin-nav");
const modalLogin = document.getElementById("modal-login");
const modalAdmin = document.getElementById("modal-admin");
const selectGatitoReserva = document.getElementById("res-gatito");

const obtenerToken = () => localStorage.getItem("tokenCriadero");

// Calcular edad exacta en meses y días a partir de la fecha de nacimiento
const calcularEdadTexto = (fechaStr) => {
    if (!fechaStr) return "";
    const nac = new Date(fechaStr + "T00:00:00");
    const hoy = new Date();
    if (isNaN(nac) || nac > hoy) return "";

    let meses = (hoy.getFullYear() - nac.getFullYear()) * 12 + (hoy.getMonth() - nac.getMonth());
    let dias = hoy.getDate() - nac.getDate();

    if (dias < 0) {
        meses -= 1;
        const ultimoDiaMesAnterior = new Date(hoy.getFullYear(), hoy.getMonth(), 0).getDate();
        dias += ultimoDiaMesAnterior;
    }

    const txtMeses = meses === 1 ? "1 mes" : `${meses} meses`;
    const txtDias = dias === 1 ? "1 día" : `${dias} días`;
    return `Edad: ${txtMeses} y ${txtDias}`;
};

// Estado de carruseles por tarjeta
const estadoCarruseles = {};

const crearBloqueCarrusel = (id, listaImagenes, tituloLightbox) => {
    const fotos = Array.isArray(listaImagenes) && listaImagenes.length > 0
        ? listaImagenes
        : ["https://placehold.co"];

    estadoCarruseles[id] = { fotos, indice: 0, titulo: tituloLightbox };

    const box = document.createElement("div");
    box.className = "carrusel-box";

    const img = document.createElement("img");
    img.id = `img-carrusel-${id}`;
    img.src = fotos[0];
    img.alt = tituloLightbox;
    img.onclick = () => {
        const actual = estadoCarruseles[id];
        abrirLightbox(actual.fotos[actual.indice], actual.titulo, actual.fotos, actual.indice);
    };

    box.appendChild(img);

    if (fotos.length > 1) {
        const btnPrev = document.createElement("button");
        btnPrev.className = "carrusel-btn carrusel-prev";
        btnPrev.textContent = "‹";
        btnPrev.onclick = (e) => { e.stopPropagation(); moverCarrusel(id, -1); };

        const btnNext = document.createElement("button");
        btnNext.className = "carrusel-btn carrusel-next";
        btnNext.textContent = "›";
        btnNext.onclick = (e) => { e.stopPropagation(); moverCarrusel(id, 1); };

        const contador = document.createElement("span");
        contador.id = `cnt-carrusel-${id}`;
        contador.className = "carrusel-contador";
        contador.textContent = `1 / ${fotos.length}`;

        box.append(btnPrev, btnNext, contador);
    }
    return box;
};

window.moverCarrusel = (id, delta) => {
    const item = estadoCarruseles[id];
    if (!item) return;
    item.indice = (item.indice + delta + item.fotos.length) % item.fotos.length;
    document.getElementById(`img-carrusel-${id}`).src = item.fotos[item.indice];
    const cnt = document.getElementById(`cnt-carrusel-${id}`);
    if (cnt) cnt.textContent = `${item.indice + 1} / ${item.fotos.length}`;
};

// Cargar sección Los Papás
const cargarPapas = async () => {
    try {
        const res = await fetch("/api/reproductores");
        const papas = await res.json();
        const adminLista = document.getElementById("admin-lista-papas");

        if (!papas.length) {
            grillaPapas.textContent = "Aún no hay reproductores cargados.";
            if (adminLista) adminLista.textContent = "Sin reproductores registrados.";
            return;
        }

        grillaPapas.innerHTML = "";
        if (adminLista) adminLista.innerHTML = "";

        papas.forEach((p) => {
            const card = document.createElement("article");
            card.className = "tarjeta";
            const fotos = p.imagenes && p.imagenes.length ? p.imagenes : (p.imagenUrl ? [p.imagenUrl] : []);
            card.appendChild(crearBloqueCarrusel(`papa-${p.id}`, fotos, `${p.nombre} — ${p.rol}`));

            const cuerpo = document.createElement("div");
            cuerpo.className = "tarjeta-cuerpo";

            const badgeRol = document.createElement("span");
            badgeRol.className = "etiqueta tag-rol";
            badgeRol.textContent = p.rol;

            const badgeEstado = document.createElement("span");
            badgeEstado.className = `etiqueta ${p.estado === "Activo" ? "estado-Activo" : "estado-descanso"}`;
            badgeEstado.textContent = p.estado || "Activo";

            const h3 = document.createElement("h3");
            h3.textContent = p.nombre;

            const info = document.createElement("p");
            info.textContent = `Variedad: ${p.variedad || "Persa"} · Color: ${p.color} · Pedigree: ${p.pedigree || "No"}`;

            cuerpo.append(badgeRol, badgeEstado, h3, info);

            if (p.caracter) {
                const pCar = document.createElement("p");
                pCar.textContent = `Carácter: ${p.caracter}`;
                cuerpo.appendChild(pCar);
            }
            if (p.descripcion) {
                const pDesc = document.createElement("p");
                pDesc.style.marginTop = "0.5rem";
                pDesc.style.fontSize = "0.9rem";
                pDesc.textContent = p.descripcion;
                cuerpo.appendChild(pDesc);
            }

            card.appendChild(cuerpo);
            grillaPapas.appendChild(card);

            // Fila en el modal de administración
            if (adminLista) {
                const fila = document.createElement("div");
                fila.className = "admin-fila";
                const txt = document.createElement("span");
                txt.textContent = `${p.nombre} (${p.rol} - ${p.estado || "Activo"})`;

                const btns = document.createElement("div");
                btns.style.display = "flex";
                btns.style.gap = "0.5rem";

                const btnEstado = document.createElement("button");
                btnEstado.className = "btn-secundario";
                btnEstado.textContent = p.estado === "Activo" ? "Pasar a Descanso" : "Pasar a Activo";
                btnEstado.onclick = () => cambiarEstadoPapa(p.id, p.estado === "Activo" ? "En descanso" : "Activo");

                const btnBorrar = document.createElement("button");
                btnBorrar.className = "btn-peligro";
                btnBorrar.textContent = "Borrar";
                btnBorrar.onclick = () => eliminarPapa(p.id);

                btns.append(btnEstado, btnBorrar);
                fila.append(txt, btns);
                adminLista.appendChild(fila);
            }
        });
    } catch (error) {
        grillaPapas.textContent = "Error al cargar los reproductores.";
    }
};

// Cargar sección Gatitos Disponibles
const cargarGatitos = async () => {
    try {
        const res = await fetch("/api/gatitos");
        const gatitos = await res.json();

        const prioridadEstado = {
            "Disponible": 1,
            "Reservado": 2,
            "En su nuevo hogar": 3,
        };

        gatitos.sort((a, b) => {
            const ordenA = prioridadEstado[a.estado] || 99;
            const ordenB = prioridadEstado[b.estado] || 99;
            return ordenA - ordenB;
        });

        const adminLista = document.getElementById("admin-lista-gatitos");

        selectGatitoReserva.innerHTML = `<option value="Consulta general / Próxima camada">Consulta general / Próxima camada</option>`;
        gatitos
            .filter((g) => g.estado === "Disponible")
            .forEach((g) => {
                const opt = document.createElement("option");
                opt.value = `${g.nombre} (${g.variedad || "Persa"} - ${g.color})`;
                opt.textContent = `${g.nombre} (${g.variedad || "Persa"} - ${g.color} - ${g.sexo})`;
                selectGatitoReserva.appendChild(opt);
            });

        if (!gatitos.length) {
            grillaGatitos.textContent = "Aún no hay gatitos publicados en la camada actual.";
            if (adminLista) adminLista.textContent = "Sin gatitos cargados.";
            return;
        }

        grillaGatitos.innerHTML = "";
        if (adminLista) adminLista.innerHTML = "";

        gatitos.forEach((g) => {
            const card = document.createElement("article");
            card.className = "tarjeta";
            const fotos = g.imagenes && g.imagenes.length ? g.imagenes : (g.imagenUrl ? [g.imagenUrl] : []);
            card.appendChild(crearBloqueCarrusel(`gatito-${g.id}`, fotos, `${g.nombre} — ${g.variedad || "Persa"} (${g.color})`));

            const cuerpo = document.createElement("div");
            cuerpo.className = "tarjeta-cuerpo";
            const topDiv = document.createElement("div");

            const badge = document.createElement("span");
            const claseEstado = g.estado === "En su nuevo hogar" ? "estado-Familia" : `estado-${g.estado}`;
            badge.className = `etiqueta ${claseEstado}`;

            badge.textContent = g.estado;

            const h3 = document.createElement("h3");
            h3.textContent = g.nombre;

            const info = document.createElement("p");
            info.textContent = `Variedad: ${g.variedad || "Persa"} · Color: ${g.color} · Sexo: ${g.sexo}`;

            topDiv.append(badge, h3, info);

            if (g.papa || g.mama) {
                const pPadres = document.createElement("p");
                pPadres.textContent = `Papás: ${g.papa || "-"} & ${g.mama || "-"}`;
                topDiv.appendChild(pPadres);
            }

            if (g.fechaNacimiento) {
                const pFecha = document.createElement("p");
                pFecha.textContent = `Nacimiento: ${g.fechaNacimiento}`;
                topDiv.appendChild(pFecha);

                const edadTexto = calcularEdadTexto(g.fechaNacimiento);
                if (edadTexto) {
                    const pEdad = document.createElement("p");
                    pEdad.className = "edad-destacada";
                    pEdad.textContent = edadTexto;
                    topDiv.appendChild(pEdad);
                }
            }

            if (g.precio) {
                const pPrecio = document.createElement("p");
                pPrecio.textContent = `Valor / Seña: $${Number(g.precio).toLocaleString("es-AR")}`;
                topDiv.appendChild(pPrecio);
            }

            if (g.descripcion) {
                const pDesc = document.createElement("p");
                pDesc.style.marginTop = "0.5rem";
                pDesc.style.fontSize = "0.9rem";
                pDesc.textContent = g.descripcion;
                topDiv.appendChild(pDesc);
            }

            cuerpo.appendChild(topDiv);

            if (g.estado === "Disponible") {
                const btnRes = document.createElement("button");
                btnRes.className = "btn-primario btn-reservar-card";
                btnRes.textContent = "Solicitar Reserva";
                btnRes.onclick = () => seleccionarParaReserva(`${g.nombre} (${g.variedad || "Persa"} - ${g.color})`);
                cuerpo.appendChild(btnRes);
            }

            card.appendChild(cuerpo);
            grillaGatitos.appendChild(card);

            if (adminLista) {
                const fila = document.createElement("div");
                fila.className = "admin-fila";
                const txt = document.createElement("span");
                txt.textContent = `${g.nombre} (${g.estado})`;

                const btns = document.createElement("div");
                btns.style.display = "flex";
                btns.style.gap = "0.5rem";
                btns.style.flexWrap = "wrap";

                const btnEditar = document.createElement("button");
                btnEditar.className = "btn-outline";
                btnEditar.textContent = "Editar";
                btnEditar.onclick = () => prepararEdicionGatito(g);

                const btnEstado = document.createElement("button");
                btnEstado.className = "btn-secundario";
                btnEstado.textContent = "Cambiar Estado";
                btnEstado.onclick = () => cambiarEstadoGatito(g.id, g.estado);

                const btnBorrar = document.createElement("button");
                btnBorrar.className = "btn-peligro";
                btnBorrar.textContent = "Borrar";
                btnBorrar.onclick = () => eliminarGatito(g.id);

                btns.append(btnEditar, btnEstado, btnBorrar);
                fila.append(txt, btns);
                adminLista.appendChild(fila);
            }

        });
    } catch (error) {
        grillaGatitos.textContent = "Error al cargar los gatitos.";
    }
};

// Cargar Galería Dinámica
const cargarGaleria = async () => {
    try {
        const res = await fetch("/api/galeria");
        const fotos = await res.json();
        const adminLista = document.getElementById("admin-lista-galeria");

        if (!fotos.length) {
            grillaGaleria.textContent = "Aún no hay fotos cargadas en la galería.";
            if (adminLista) adminLista.textContent = "Sin fotos en la galería.";
            return;
        }

        grillaGaleria.innerHTML = "";
        if (adminLista) adminLista.innerHTML = "";

        fotos.forEach((f) => {
            const fig = document.createElement("figure");
            fig.className = "item-galeria";
            fig.onclick = () => abrirLightbox(f.imagenUrl, f.titulo);

            const img = document.createElement("img");
            img.src = f.imagenUrl;
            img.alt = f.titulo;

            const cap = document.createElement("figcaption");
            cap.textContent = f.titulo;

            fig.append(img, cap);
            grillaGaleria.appendChild(fig);

            if (adminLista) {
                const fila = document.createElement("div");
                fila.className = "admin-fila";
                const txt = document.createElement("span");
                txt.textContent = f.titulo;
                const btnBorrar = document.createElement("button");
                btnBorrar.className = "btn-peligro";
                btnBorrar.textContent = "Borrar";
                btnBorrar.onclick = () => eliminarFotoGaleria(f.id);
                fila.append(txt, btnBorrar);
                adminLista.appendChild(fila);
            }
        });
    } catch (error) {
        grillaGaleria.textContent = "Error al cargar la galería.";
    }
};

// Cargar Reservas en Admin
const cargarReservas = async () => {
    const listaReservas = document.getElementById("lista-reservas");
    if (!obtenerToken()) return;
    try {
        const res = await fetch("/api/reservas", {
            headers: { Authorization: `Bearer ${obtenerToken()}` },
        });
        const reservas = await res.json();

        if (!reservas.length) {
            listaReservas.textContent = "No hay solicitudes de reserva pendientes.";
            return;
        }

        listaReservas.innerHTML = "";
        reservas.forEach((r) => {
            const fila = document.createElement("div");
            fila.className = "admin-fila";
            const info = document.createElement("div");
            info.textContent = `${r.nombreCliente} — Interés: ${r.gatitoInteres} | Tel: ${r.telefono} | Email: ${r.email} ${r.mensaje ? `("${r.mensaje}")` : ""}`;
            const btnBorrar = document.createElement("button");
            btnBorrar.className = "btn-peligro";
            btnBorrar.textContent = "Eliminar";
            btnBorrar.onclick = () => eliminarReserva(r.id);
            fila.append(info, btnBorrar);
            listaReservas.appendChild(fila);
        });
    } catch (error) {
        listaReservas.textContent = "Error al cargar reservas.";
    }
};

// Formulario Público de Reserva
window.seleccionarParaReserva = (opcion) => {
    selectGatitoReserva.value = opcion;
    document.getElementById("reserva").scrollIntoView({ behavior: "smooth" });
    document.getElementById("res-nombre").focus();
};

document.getElementById("form-reserva").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("btn-enviar-reserva");
    btn.disabled = true;
    btn.textContent = "Enviando...";

    const datos = {
        nombreCliente: document.getElementById("res-nombre").value.trim(),
        telefono: document.getElementById("res-telefono").value.trim(),
        email: document.getElementById("res-email").value.trim(),
        gatitoInteres: selectGatitoReserva.value,
        mensaje: document.getElementById("res-mensaje").value.trim(),
    };

    try {
        const res = await fetch("/api/reservas", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(datos),
        });
        if (!res.ok) return alert("Completá todos los campos obligatorios.");
        alert("¡Solicitud enviada! Nelson o Edit se comunicarán con vos muy pronto.");
        e.target.reset();
        if (obtenerToken()) cargarReservas();
    } catch (err) {
        alert("Error de conexión.");
    } finally {
        btn.disabled = false;
        btn.textContent = "Enviar Solicitud de Reserva";
    }
});

// Botón Administrador en Navbar -> Abre Login o Modal Admin
btnAdminNav.addEventListener("click", () => {
    if (obtenerToken()) {
        modalAdmin.classList.remove("oculto");
        cargarReservas();
    } else {
        modalLogin.classList.remove("oculto");
    }
});

document.getElementById("cerrar-login").onclick = () => modalLogin.classList.add("oculto");
document.getElementById("cerrar-admin").onclick = () => modalAdmin.classList.add("oculto");

window.cambiarTabAdmin = (tabId, btn) => {
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.add("oculto"));
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("activo"));
    document.getElementById(tabId).classList.remove("oculto");
    btn.classList.add("activo");
};

document.getElementById("form-login").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) return alert(data.error || "Credenciales incorrectas");

    localStorage.setItem("tokenCriadero", data.token);
    modalLogin.classList.add("oculto");
    e.target.reset();
    modalAdmin.classList.remove("oculto");
    cargarReservas();
});

document.getElementById("btn-cerrar-sesion").onclick = () => {
    localStorage.removeItem("tokenCriadero");
    modalAdmin.classList.add("oculto");
};

let idGatitoEditando = null;
let fotosActualesEdicion = [];

const renderizarMiniaturasGatito = () => {
    const cont = document.getElementById("contenedor-miniaturas-gatito");
    if (!cont) return;

    if (!idGatitoEditando || fotosActualesEdicion.length === 0) {
        cont.innerHTML = "";
        cont.classList.add("oculto");
        return;
    }

    cont.classList.remove("oculto");
    cont.innerHTML = "";

    fotosActualesEdicion.forEach((url, index) => {
        const item = document.createElement("div");
        item.className = "miniatura-item";

        const img = document.createElement("img");
        img.src = url;
        img.alt = `Foto ${index + 1}`;

        const btnQuitar = document.createElement("button");
        btnQuitar.type = "button";
        btnQuitar.className = "btn-quitar-miniatura";
        btnQuitar.title = "Quitar esta foto";
        btnQuitar.textContent = "×";
        btnQuitar.onclick = () => {
            fotosActualesEdicion.splice(index, 1);
            renderizarMiniaturasGatito();
        };

        item.append(img, btnQuitar);
        cont.appendChild(item);
    });
};

window.prepararEdicionGatito = (g) => {
    idGatitoEditando = g.id;
    fotosActualesEdicion = Array.isArray(g.imagenes) && g.imagenes.length > 0
        ? [...g.imagenes]
        : (g.imagenUrl ? [g.imagenUrl] : []);

    document.getElementById("titulo-form-gatito").textContent = `Editando a: ${g.nombre}`;
    document.getElementById("g-nombre").value = g.nombre || "";
    document.getElementById("g-variedad").value = g.variedad || "";
    document.getElementById("g-color").value = g.color || "";
    document.getElementById("g-sexo").value = g.sexo || "";
    document.getElementById("g-papa").value = g.papa || "";
    document.getElementById("g-mama").value = g.mama || "";
    document.getElementById("g-fecha").value = g.fechaNacimiento || "";
    document.getElementById("g-precio").value = g.precio || "";
    document.getElementById("g-estado").value = g.estado || "Disponible";
    document.getElementById("g-descripcion").value = g.descripcion || "";
    document.getElementById("g-fotos").value = "";

    renderizarMiniaturasGatito();

    document.getElementById("btn-guardar-gatito").textContent = "Guardar Cambios";
    document.getElementById("btn-cancelar-edicion-gatito").classList.remove("oculto");
    document.querySelector(".modal-admin-contenido").scrollTo({ top: 0, behavior: "smooth" });
};

window.cancelarEdicionGatito = () => {
    idGatitoEditando = null;
    fotosActualesEdicion = [];
    renderizarMiniaturasGatito();
    document.getElementById("form-gatito").reset();
    document.getElementById("titulo-form-gatito").textContent = "Publicar Nuevo Gatito";
    document.getElementById("btn-guardar-gatito").textContent = "Publicar Gatito";
    document.getElementById("btn-cancelar-edicion-gatito").classList.add("oculto");
};

// Subir o Editar Gatito (múltiples fotos)
document.getElementById("form-gatito").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("btn-guardar-gatito");
    btn.disabled = true;
    btn.textContent = idGatitoEditando ? "Guardando cambios..." : "Subiendo fotos...";

    const fd = new FormData();
    fd.append("nombre", document.getElementById("g-nombre").value);
    fd.append("variedad", document.getElementById("g-variedad").value);
    fd.append("color", document.getElementById("g-color").value);
    fd.append("sexo", document.getElementById("g-sexo").value);
    fd.append("papa", document.getElementById("g-papa").value);
    fd.append("mama", document.getElementById("g-mama").value);
    fd.append("fechaNacimiento", document.getElementById("g-fecha").value);
    fd.append("precio", document.getElementById("g-precio").value);
    fd.append("estado", document.getElementById("g-estado").value);
    fd.append("descripcion", document.getElementById("g-descripcion").value);

    if (idGatitoEditando) {
        fd.append("imagenesActuales", JSON.stringify(fotosActualesEdicion));
    }

    const archivos = document.getElementById("g-fotos").files;
    for (let i = 0; i < archivos.length; i++) {
        fd.append("fotos", archivos[i]);
    }

    const url = idGatitoEditando ? `/api/gatitos/${idGatitoEditando}` : "/api/gatitos";
    const metodo = idGatitoEditando ? "PUT" : "POST";

    try {
        const res = await fetch(url, {
            method: metodo,
            headers: { Authorization: `Bearer ${obtenerToken()}` },
            body: fd,
        });
        if (!res.ok) return alert("Error al guardar el gatito.");
        cancelarEdicionGatito();
        cargarGatitos();
    } finally {
        btn.disabled = false;
        btn.textContent = idGatitoEditando ? "Guardar Cambios" : "Publicar Gatito";
    }
});


// Subir Papá / Mamá (múltiples fotos)
document.getElementById("form-papa").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("btn-guardar-papa");
    btn.disabled = true;
    btn.textContent = "Subiendo fotos...";

    const fd = new FormData();
    fd.append("nombre", document.getElementById("p-nombre").value);
    fd.append("rol", document.getElementById("p-rol").value);
    fd.append("variedad", document.getElementById("p-variedad").value);
    fd.append("color", document.getElementById("p-color").value);
    fd.append("pedigree", document.getElementById("p-pedigree").value);
    fd.append("estado", document.getElementById("p-estado").value);
    fd.append("caracter", document.getElementById("p-caracter").value);
    fd.append("descripcion", document.getElementById("p-descripcion").value);

    const archivos = document.getElementById("p-fotos").files;
    for (let i = 0; i < archivos.length; i++) {
        fd.append("fotos", archivos[i]);
    }

    try {
        const res = await fetch("/api/reproductores", {
            method: "POST",
            headers: { Authorization: `Bearer ${obtenerToken()}` },
            body: fd,
        });
        if (!res.ok) return alert("Error al guardar reproductor.");
        e.target.reset();
        cargarPapas();
    } finally {
        btn.disabled = false;
        btn.textContent = "Guardar Reproductor";
    }
});

// Vista previa con descripción individual al elegir fotos para Galería
document.getElementById("gal-fotos").addEventListener("change", (e) => {
    const cont = document.getElementById("lista-preview-galeria");
    cont.innerHTML = "";
    const archivos = e.target.files;

    for (let i = 0; i < archivos.length; i++) {
        const fila = document.createElement("div");
        fila.style.display = "flex";
        fila.style.alignItems = "center";
        fila.style.gap = "0.8rem";
        fila.style.background = "var(--crema-fondo)";
        fila.style.padding = "0.5rem";
        fila.style.borderRadius = "10px";
        fila.style.border = "1px solid var(--borde)";

        const img = document.createElement("img");
        img.src = URL.createObjectURL(archivos[i]);
        img.style.width = "64px";
        img.style.height = "64px";
        img.style.objectFit = "cover";
        img.style.borderRadius = "8px";

        const inputTitulo = document.createElement("input");
        inputTitulo.type = "text";
        inputTitulo.className = "input-titulo-galeria";
        inputTitulo.placeholder = `Descripción para foto ${i + 1} (ej: Jugando en el patio)`;
        inputTitulo.style.flex = "1";

        fila.append(img, inputTitulo);
        cont.appendChild(fila);
    }
});

// Subir Fotos a Galería con descripciones individuales
document.getElementById("form-galeria").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("btn-guardar-galeria");
    btn.disabled = true;
    btn.textContent = "Subiendo fotos...";

    const fd = new FormData();
    const archivos = document.getElementById("gal-fotos").files;
    const inputsTitulos = document.querySelectorAll(".input-titulo-galeria");
    const titulos = [];

    for (let i = 0; i < archivos.length; i++) {
        fd.append("fotos", archivos[i]);
        titulos.push(inputsTitulos[i] ? inputsTitulos[i].value : "");
    }

    fd.append("titulos", JSON.stringify(titulos));

    try {
        const res = await fetch("/api/galeria", {
            method: "POST",
            headers: { Authorization: `Bearer ${obtenerToken()}` },
            body: fd,
        });
        if (!res.ok) return alert("Error al subir fotos a la galería.");
        e.target.reset();
        document.getElementById("lista-preview-galeria").innerHTML = "";
        cargarGaleria();
    } finally {
        btn.disabled = false;
        btn.textContent = "Subir a Galería";
    }
});


// Acciones de edición y borrado en Admin
window.cambiarEstadoGatito = async (id, actual) => {
    const orden = ["Disponible", "Reservado", "En su nuevo hogar"];
    const siguiente = orden[(orden.indexOf(actual) + 1) % orden.length];
    await fetch(`/api/gatitos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${obtenerToken()}` },
        body: JSON.stringify({ estado: siguiente }),
    });
    cargarGatitos();
};

window.eliminarGatito = async (id) => {
    if (!confirm("¿Borrar este gatito?")) return;
    await fetch(`/api/gatitos/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${obtenerToken()}` } });
    cargarGatitos();
};

window.cambiarEstadoPapa = async (id, nuevoEstado) => {
    await fetch(`/api/reproductores/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${obtenerToken()}`,
        },
        body: JSON.stringify({ estado: nuevoEstado }),
    });
    cargarPapas();
};

window.eliminarPapa = async (id) => {
    if (!confirm("¿Borrar este reproductor?")) return;
    await fetch(`/api/reproductores/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${obtenerToken()}` },
    });
    cargarPapas();
};

window.eliminarFotoGaleria = async (id) => {
    if (!confirm("¿Borrar esta foto de la galería?")) return;
    await fetch(`/api/galeria/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${obtenerToken()}` },
    });
    cargarGaleria();
};

window.eliminarReserva = async (id) => {
    if (!confirm("¿Eliminar esta solicitud de reserva?")) return;
    await fetch(`/api/reservas/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${obtenerToken()}` },
    });
    cargarReservas();
};

let lightboxEstado = { fotos: [], indice: 0, titulo: "" };

window.abrirLightbox = (src, texto, listaFotos = null, indiceInicial = 0) => {
    lightboxEstado = {
        fotos: Array.isArray(listaFotos) && listaFotos.length ? listaFotos : [src],
        indice: indiceInicial,
        titulo: texto || "",
    };
    actualizarVistaLightbox();
    document.getElementById("modal-lightbox").classList.remove("oculto");
};

const actualizarVistaLightbox = () => {
    const { fotos, indice, titulo } = lightboxEstado;
    document.getElementById("lightbox-img").src = fotos[indice];
    const sufijo = fotos.length > 1 ? ` (${indice + 1} / ${fotos.length})` : "";
    document.getElementById("lightbox-caption").textContent = `${titulo}${sufijo}`;

    document.getElementById("lb-prev").classList.toggle("oculto", fotos.length <= 1);
    document.getElementById("lb-next").classList.toggle("oculto", fotos.length <= 1);
};

window.moverLightbox = (delta) => {
    if (lightboxEstado.fotos.length <= 1) return;
    lightboxEstado.indice = (lightboxEstado.indice + delta + lightboxEstado.fotos.length) % lightboxEstado.fotos.length;
    actualizarVistaLightbox();
};

window.cerrarLightbox = () => {
    document.getElementById("modal-lightbox").classList.add("oculto");
};

document.addEventListener("keydown", (e) => {
    if (document.getElementById("modal-lightbox").classList.contains("oculto")) return;
    if (e.key === "Escape") cerrarLightbox();
    if (e.key === "ArrowLeft") moverLightbox(-1);
    if (e.key === "ArrowRight") moverLightbox(1);
});

// =========================================
// MENÚ HAMBURGUESA (MÓVIL)
// =========================================
const btnHamburguesa = document.getElementById("btn-hamburguesa");
const menuNavegacion = document.getElementById("menu-navegacion");

if (btnHamburguesa && menuNavegacion) {
    btnHamburguesa.addEventListener("click", () => {
        const estaAbierto = menuNavegacion.classList.toggle("abierto");
        btnHamburguesa.textContent = estaAbierto ? "✕" : "☰";
        btnHamburguesa.setAttribute("aria-expanded", estaAbierto);
    });

    // Cerrar el menú automáticamente al tocar cualquier enlace o botón
    menuNavegacion.querySelectorAll("a, button").forEach((item) => {
        item.addEventListener("click", () => {
            menuNavegacion.classList.remove("abierto");
            btnHamburguesa.textContent = "☰";
            btnHamburguesa.setAttribute("aria-expanded", "false");
        });
    });
}


cargarPapas();
cargarGatitos();
cargarGaleria();
