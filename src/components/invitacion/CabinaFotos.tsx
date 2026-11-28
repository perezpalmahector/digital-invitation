import React, { useEffect, useRef, useState } from "react";
import {
    Camera,
    Upload,
    Sparkles,
    Send,
    RotateCcw,
    Lock,
    Globe,
    CheckCircle2,
    Image as ImageIcon,
    Move,
    ZoomIn,
    RotateCw,
} from "lucide-react";
import { invitacionConfig } from "../../config/invitacion.config";
import {
    obtenerRecuerdosAprobados,
    subirRecuerdoFoto,
    type RecuerdoFoto,
} from "../../services/recuerdos.service";

interface CabinaFotosProps {
    familiaId?: string;
    nombreFamilia?: string;
    puedeSubirFotos?: boolean;
}

interface ObjetoColocado {
    uid: string;
    id: string;
    etiqueta: string;
    archivo: string;
    posX: number;
    posY: number;
    escala: number;
    rotacion: number;
}

const cargarImagen = (src: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
    });

export const CabinaFotos: React.FC<CabinaFotosProps> = ({
    familiaId,
    nombreFamilia = "Invitado Especial",
    puedeSubirFotos,
}) => {
    const { cabinaFotos, colores } = invitacionConfig;
    const inputArchivoRef = useRef<HTMLInputElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const contenedorPreviewRef = useRef<HTMLDivElement | null>(null);

    const marcosConfig = cabinaFotos?.marcos ?? [];
    const objetosConfig = cabinaFotos?.objetos ?? [];
    const primerMarcoId = marcosConfig.at(0)?.id ?? "ninguno";

    const [imagenOriginal, setImagenOriginal] =
        useState<HTMLImageElement | null>(null);
    const [fotoBaseUrl, setFotoBaseUrl] = useState<string>("");
    const [marcoId, setMarcoId] = useState<string>(primerMarcoId);

    const [objetosColocados, setObjetosColocados] = useState<ObjetoColocado[]>(
        []
    );
    const [objetoSeleccionadoUid, setObjetoSeleccionadoUid] = useState<
        string | null
    >(null);
    const [arrastrando, setArrastrando] = useState<boolean>(false);

    const [mensaje, setMensaje] = useState("");
    const [permitirPublicar, setPermitirPublicar] = useState(true);
    const [subiendo, setSubiendo] = useState(false);
    const [enviadoOk, setEnviadoOk] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [galeriaAprobada, setGaleriaAprobada] = useState<RecuerdoFoto[]>([]);
    const params = new URLSearchParams(window.location.search);
    const idFamiliaActual = familiaId || params.get("familia") || "";

    const habilitada = cabinaFotos?.habilitada ?? false;
    const soloPruebas = cabinaFotos?.soloFamiliasPrueba ?? true;
    const listaPruebas = cabinaFotos?.familiasPruebaIds ?? [];
    const permisoFamilia = puedeSubirFotos !== false;
    const tieneAcceso =
        habilitada &&
        permisoFamilia &&
        (!soloPruebas || listaPruebas.includes(idFamiliaActual));

    useEffect(() => {
        if (!tieneAcceso || !cabinaFotos?.mostrarGaleriaPublica) return;
        void obtenerRecuerdosAprobados().then(setGaleriaAprobada);
    }, [tieneAcceso, cabinaFotos?.mostrarGaleriaPublica]);

    if (!tieneAcceso) {
        return null;
    }

    const marcoActivo = marcosConfig.find((m) => m.id === marcoId);
    const objetoSeleccionado = objetosColocados.find(
        (o) => o.uid === objetoSeleccionadoUid
    );

    const agregarOQuitarObjeto = (nuevoId: string) => {
        if (nuevoId === "ninguno") {
            setObjetosColocados([]);
            setObjetoSeleccionadoUid(null);
            return;
        }

        const yaExiste = objetosColocados.find((o) => o.id === nuevoId);
        if (yaExiste) {
            const filtrados = objetosColocados.filter((o) => o.id !== nuevoId);
            setObjetosColocados(filtrados);
            setObjetoSeleccionadoUid(filtrados.at(-1)?.uid ?? null);
            return;
        }

        const configObj = objetosConfig.find((o) => o.id === nuevoId);
        if (!configObj) return;

        const base =
            objetosColocados.length >= 2
                ? objetosColocados.slice(1)
                : objetosColocados;
        const nuevoUid = `${nuevoId}-${Date.now()}`;
        const nuevoItem: ObjetoColocado = {
            uid: nuevoUid,
            id: configObj.id,
            etiqueta: configObj.etiqueta,
            archivo: configObj.archivo,
            posX: 0.5,
            posY: configObj.posYInicial ?? 0.25,
            escala: configObj.escalaInicial ?? 0.42,
            rotacion: 0,
        };

        setObjetosColocados([...base, nuevoItem]);
        setObjetoSeleccionadoUid(nuevoUid);
    };

    const actualizarObjetoActivo = (cambios: Partial<ObjetoColocado>) => {
        if (!objetoSeleccionadoUid) return;
        setObjetosColocados((prev) =>
            prev.map((item) =>
                item.uid === objetoSeleccionadoUid ? { ...item, ...cambios } : item
            )
        );
    };

    const manejarSeleccionFoto = (e: React.ChangeEvent<HTMLInputElement>) => {
        const archivo = e.target.files?.item(0);
        if (!archivo) return;

        setErrorMsg("");
        setEnviadoOk(false);

        const lector = new FileReader();
        lector.onload = () => {
            const dataUrl = lector.result as string;
            const img = new Image();
            img.onload = () => {
                setImagenOriginal(img);
                setFotoBaseUrl(dataUrl);
            };
            img.src = dataUrl;
        };
        lector.readAsDataURL(archivo);
    };

    const actualizarPosicionPuntero = (clientX: number, clientY: number) => {
        const cont = contenedorPreviewRef.current;
        if (!cont || !objetoSeleccionadoUid) return;
        const rect = cont.getBoundingClientRect();
        const nx = Math.min(0.95, Math.max(0.05, (clientX - rect.left) / rect.width));
        const ny = Math.min(0.95, Math.max(0.05, (clientY - rect.top) / rect.height));
        actualizarObjetoActivo({ posX: nx, posY: ny });
    };

    const generarImagenFinalBase64 = async (): Promise<string> => {
        if (!imagenOriginal || !canvasRef.current) {
            throw new Error("No hay imagen cargada.");
        }

        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("No se pudo inicializar el lienzo.");

        const maxAncho = 1080;
        const escala = Math.min(1, maxAncho / imagenOriginal.width);
        const w = Math.round(imagenOriginal.width * escala);
        const h = Math.round(imagenOriginal.height * escala);

        canvas.width = w;
        canvas.height = h;
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(imagenOriginal, 0, 0, w, h);

        for (const obj of objetosColocados) {
            const imgObj = await cargarImagen(obj.archivo);
            const anchoObj = w * obj.escala;
            const altoObj = anchoObj * (imgObj.height / imgObj.width);

            ctx.save();
            ctx.translate(w * obj.posX, h * obj.posY);
            ctx.rotate((obj.rotacion * Math.PI) / 180);
            ctx.drawImage(imgObj, -anchoObj / 2, -altoObj / 2, anchoObj, altoObj);
            ctx.restore();
        }

        if (marcoActivo) {
            const imgMarco = await cargarImagen(marcoActivo.archivo);
            ctx.drawImage(imgMarco, 0, 0, w, h);
        }

        return canvas.toDataURL("image/jpeg", 0.84);
    };

    const manejarGuardarRecuerdo = async () => {
        if (!imagenOriginal || subiendo) return;

        try {
            setSubiendo(true);
            setErrorMsg("");

            const imagenFinal = await generarImagenFinalBase64();
            const etiquetaTematica =
                [marcoActivo?.etiqueta, ...objetosColocados.map((o) => o.etiqueta)]
                    .filter(Boolean)
                    .join(" + ") || "Natural";

            await subirRecuerdoFoto({
                familiaId: idFamiliaActual || "INVITADO",
                nombreFamilia,
                mensaje,
                tematica: etiquetaTematica,
                imagenBase64Jpeg: imagenFinal,
                esPublicaSolicitada: permitirPublicar,
            });

            setEnviadoOk(true);
            setImagenOriginal(null);
            setFotoBaseUrl("");
            setMensaje("");
            setObjetosColocados([]);
            setObjetoSeleccionadoUid(null);
        } catch (err) {
            console.error(err);
            setErrorMsg(
                err instanceof Error
                    ? err.message
                    : "No se pudo guardar la foto. Intenta de nuevo."
            );
        } finally {
            setSubiendo(false);
        }
    };
    const estiloColores = {
        paloDeRosa: colores?.paloDeRosa ?? "#D59A9E",
        doradoChampagne: colores?.doradoChampagne ?? "#D4AF37",
        blancoHueso: colores?.blancoHueso ?? "#F9F6F0",
        rosaRubor: colores?.rosaRubor ?? "#F4C2C2",
        cremaMarfil: colores?.cremaMarfil ?? "#EFE6D5",
    };

    return (
        <section
            id="cabina-fotos"
            style={{
                backgroundColor: estiloColores.blancoHueso,
                padding: "4.5rem 1.25rem",
                textAlign: "center",
                borderTop: `1px solid ${estiloColores.rosaRubor}`,
            }}
        >
            <div style={{ maxWidth: "680px", margin: "0 auto" }}>
                <span
                    style={{
                        color: estiloColores.doradoChampagne,
                        textTransform: "uppercase",
                        letterSpacing: "0.18em",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                    }}
                >
                    {soloPruebas ? "Modo Vista Previa · Solo Pruebas" : "Cabina de Recuerdos"}
                </span>

                <h2
                    style={{
                        color: estiloColores.paloDeRosa,
                        fontFamily: "Georgia, serif",
                        fontSize: "2rem",
                        marginTop: "0.5rem",
                        fontWeight: 500,
                    }}
                >
                    {cabinaFotos?.titulo || "Recuerdo Fotográfico"}
                </h2>

                <p
                    style={{
                        color: "#5C3A3C",
                        fontSize: "0.95rem",
                        maxWidth: "520px",
                        margin: "0.5rem auto 1.75rem auto",
                        lineHeight: 1.5,
                    }}
                >
                    {cabinaFotos?.subtitulo}
                </p>

                <div
                    style={{
                        backgroundColor: estiloColores.cremaMarfil,
                        border: `1px solid ${estiloColores.doradoChampagne}`,
                        borderRadius: "1rem",
                        padding: "1.75rem 1.25rem",
                        boxShadow: "0 6px 20px rgba(0, 0, 0, 0.05)",
                    }}
                >
                    <canvas ref={canvasRef} style={{ display: "none" }} />

                    <input
                        ref={inputArchivoRef}
                        type="file"
                        accept="image/*"
                        capture="user"
                        onChange={manejarSeleccionFoto}
                        style={{ display: "none" }}
                    />

                    {!fotoBaseUrl ? (
                        <div style={{ padding: "1.5rem 0.5rem" }}>
                            <div
                                style={{
                                    display: "flex",
                                    gap: "0.75rem",
                                    justifyContent: "center",
                                    flexWrap: "wrap",
                                }}
                            >
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (inputArchivoRef.current) {
                                            inputArchivoRef.current.setAttribute("capture", "user");
                                            inputArchivoRef.current.click();
                                        }
                                    }}
                                    style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "8px",
                                        background: `linear-gradient(135deg, ${estiloColores.paloDeRosa}, #bd8287)`,
                                        color: estiloColores.blancoHueso,
                                        border: `1.5px solid ${estiloColores.doradoChampagne}`,
                                        padding: "12px 22px",
                                        borderRadius: "9999px",
                                        fontSize: "0.92rem",
                                        fontWeight: 700,
                                        cursor: "pointer",
                                    }}
                                >
                                    <Camera size={18} />
                                    <span>Tomar selfie ahora</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        if (inputArchivoRef.current) {
                                            inputArchivoRef.current.removeAttribute("capture");
                                            inputArchivoRef.current.click();
                                        }
                                    }}
                                    style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "8px",
                                        backgroundColor: estiloColores.blancoHueso,
                                        color: "#5C3A3C",
                                        border: `1px solid ${estiloColores.doradoChampagne}`,
                                        padding: "12px 20px",
                                        borderRadius: "9999px",
                                        fontSize: "0.9rem",
                                        fontWeight: 600,
                                        cursor: "pointer",
                                    }}
                                >
                                    <Upload size={17} />
                                    <span>Elegir de galería</span>
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div>
                            <div
                                ref={contenedorPreviewRef}
                                onPointerDown={(e) => {
                                    if (!objetoSeleccionadoUid) return;
                                    setArrastrando(true);
                                    e.currentTarget.setPointerCapture(e.pointerId);
                                    actualizarPosicionPuntero(e.clientX, e.clientY);
                                }}
                                onPointerMove={(e) => {
                                    if (!arrastrando || !objetoSeleccionadoUid) return;
                                    actualizarPosicionPuntero(e.clientX, e.clientY);
                                }}
                                onPointerUp={() => setArrastrando(false)}
                                onPointerCancel={() => setArrastrando(false)}
                                style={{
                                    position: "relative",
                                    maxWidth: "350px",
                                    margin: "0 auto 0.75rem auto",
                                    borderRadius: "0.85rem",
                                    overflow: "hidden",
                                    border: `2px solid ${estiloColores.doradoChampagne}`,
                                    boxShadow: "0 8px 22px rgba(90,60,60,0.16)",
                                    touchAction: objetosColocados.length > 0 ? "none" : "auto",
                                    userSelect: "none",
                                    cursor: objetosColocados.length > 0 ? "grab" : "default",
                                }}
                            >
                                <img
                                    src={fotoBaseUrl}
                                    alt="Selfie base"
                                    draggable={false}
                                    style={{ width: "100%", display: "block" }}
                                />

                                {objetosColocados.map((obj) => {
                                    const esActivo = obj.uid === objetoSeleccionadoUid;
                                    return (
                                        <img
                                            key={obj.uid}
                                            src={obj.archivo}
                                            alt={obj.etiqueta}
                                            draggable={false}
                                            onPointerDown={(e) => {
                                                e.stopPropagation();
                                                setObjetoSeleccionadoUid(obj.uid);
                                                setArrastrando(true);
                                                contenedorPreviewRef.current?.setPointerCapture(
                                                    e.pointerId
                                                );
                                            }}
                                            style={{
                                                position: "absolute",
                                                left: `${obj.posX * 100}%`,
                                                top: `${obj.posY * 100}%`,
                                                width: `${obj.escala * 100}%`,
                                                transform: `translate(-50%, -50%) rotate(${obj.rotacion}deg)`,
                                                cursor: "grab",
                                                outline: esActivo
                                                    ? `1.5px dashed ${estiloColores.doradoChampagne}`
                                                    : "none",
                                                borderRadius: "8px",
                                                filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.35))",
                                            }}
                                        />
                                    );
                                })}

                                {marcoActivo && (
                                    <img
                                        src={marcoActivo.archivo}
                                        alt={marcoActivo.etiqueta}
                                        draggable={false}
                                        style={{
                                            position: "absolute",
                                            inset: 0,
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "fill",
                                            pointerEvents: "none",
                                        }}
                                    />
                                )}
                            </div>

                            {objetoSeleccionado && (
                                <div
                                    style={{
                                        maxWidth: "350px",
                                        margin: "0 auto 1.1rem auto",
                                        padding: "0.65rem 0.9rem",
                                        borderRadius: "0.75rem",
                                        backgroundColor: estiloColores.blancoHueso,
                                        border: `1px solid ${estiloColores.rosaRubor}`,
                                    }}
                                >
                                    <p
                                        style={{
                                            color: "#5C3A3C",
                                            fontSize: "0.78rem",
                                            margin: "0 0 0.5rem 0",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            gap: "5px",
                                        }}
                                    >
                                        <Move size={13} color={estiloColores.doradoChampagne} />
                                        <span>
                                            Editando: <strong>{objetoSeleccionado.etiqueta}</strong>
                                        </span>
                                    </p>

                                    <div style={{ display: "grid", gap: "0.45rem" }}>
                                        <label
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "8px",
                                                fontSize: "0.78rem",
                                                color: "#5C3A3C",
                                            }}
                                        >
                                            <ZoomIn size={14} color={estiloColores.paloDeRosa} />
                                            <span style={{ minWidth: "54px", textAlign: "left" }}>
                                                Tamaño
                                            </span>
                                            <input
                                                type="range"
                                                min={0.18}
                                                max={0.85}
                                                step={0.02}
                                                value={objetoSeleccionado.escala}
                                                onChange={(e) =>
                                                    actualizarObjetoActivo({
                                                        escala: Number(e.target.value),
                                                    })
                                                }
                                                style={{ flex: 1, accentColor: estiloColores.paloDeRosa }}
                                            />
                                        </label>

                                        <label
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "8px",
                                                fontSize: "0.78rem",
                                                color: "#5C3A3C",
                                            }}
                                        >
                                            <RotateCw size={14} color={estiloColores.paloDeRosa} />
                                            <span style={{ minWidth: "54px", textAlign: "left" }}>
                                                Girar
                                            </span>
                                            <input
                                                type="range"
                                                min={-45}
                                                max={45}
                                                step={1}
                                                value={objetoSeleccionado.rotacion}
                                                onChange={(e) =>
                                                    actualizarObjetoActivo({
                                                        rotacion: Number(e.target.value),
                                                    })
                                                }
                                                style={{ flex: 1, accentColor: estiloColores.paloDeRosa }}
                                            />
                                        </label>
                                    </div>
                                </div>
                            )}

                            <p
                                style={{
                                    color: "#5C3A3C",
                                    fontSize: "0.84rem",
                                    fontWeight: 600,
                                    marginBottom: "0.45rem",
                                }}
                            >
                                1. Elige un marco:
                            </p>
                            <div
                                style={{
                                    display: "flex",
                                    gap: "0.45rem",
                                    justifyContent: "center",
                                    flexWrap: "wrap",
                                    marginBottom: "1rem",
                                }}
                            >
                                <button
                                    type="button"
                                    onClick={() => setMarcoId("ninguno")}
                                    style={{
                                        padding: "6px 13px",
                                        borderRadius: "999px",
                                        fontSize: "0.82rem",
                                        fontWeight: 600,
                                        cursor: "pointer",
                                        border: `1px solid ${estiloColores.doradoChampagne}`,
                                        backgroundColor:
                                            marcoId === "ninguno"
                                                ? estiloColores.paloDeRosa
                                                : estiloColores.blancoHueso,
                                        color: marcoId === "ninguno" ? "#ffffff" : "#5C3A3C",
                                    }}
                                >
                                    Sin marco
                                </button>
                                {marcosConfig.map((m) => (
                                    <button
                                        key={m.id}
                                        type="button"
                                        onClick={() => setMarcoId(m.id)}
                                        style={{
                                            padding: "6px 13px",
                                            borderRadius: "999px",
                                            fontSize: "0.82rem",
                                            fontWeight: 600,
                                            cursor: "pointer",
                                            border: `1px solid ${estiloColores.doradoChampagne}`,
                                            backgroundColor:
                                                marcoId === m.id
                                                    ? estiloColores.paloDeRosa
                                                    : estiloColores.blancoHueso,
                                            color: marcoId === m.id ? "#ffffff" : "#5C3A3C",
                                        }}
                                    >
                                        {m.etiqueta}
                                    </button>
                                ))}
                            </div>

                            <p
                                style={{
                                    color: "#5C3A3C",
                                    fontSize: "0.84rem",
                                    fontWeight: 600,
                                    marginBottom: "0.45rem",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: "5px",
                                }}
                            >
                                <Sparkles size={14} color={estiloColores.doradoChampagne} />
                                <span>2. Agrega hasta 2 accesorios (opcional):</span>
                            </p>
                            <div
                                style={{
                                    display: "flex",
                                    gap: "0.45rem",
                                    justifyContent: "center",
                                    flexWrap: "wrap",
                                    marginBottom: "1.2rem",
                                }}
                            >
                                <button
                                    type="button"
                                    onClick={() => agregarOQuitarObjeto("ninguno")}
                                    style={{
                                        padding: "6px 12px",
                                        borderRadius: "999px",
                                        fontSize: "0.8rem",
                                        fontWeight: 600,
                                        cursor: "pointer",
                                        border: `1px solid ${estiloColores.rosaRubor}`,
                                        backgroundColor:
                                            objetosColocados.length === 0
                                                ? estiloColores.paloDeRosa
                                                : estiloColores.blancoHueso,
                                        color: objetosColocados.length === 0 ? "#ffffff" : "#5C3A3C",
                                    }}
                                >
                                    Ninguno
                                </button>
                                {objetosConfig.map((obj) => {
                                    const activo = objetosColocados.some((o) => o.id === obj.id);
                                    return (
                                        <button
                                            key={obj.id}
                                            type="button"
                                            onClick={() => agregarOQuitarObjeto(obj.id)}
                                            style={{
                                                display: "inline-flex",
                                                alignItems: "center",
                                                gap: "6px",
                                                padding: "5px 12px",
                                                borderRadius: "999px",
                                                fontSize: "0.8rem",
                                                fontWeight: 600,
                                                cursor: "pointer",
                                                border: `1px solid ${estiloColores.doradoChampagne}`,
                                                backgroundColor: activo
                                                    ? estiloColores.paloDeRosa
                                                    : estiloColores.blancoHueso,
                                                color: activo ? "#ffffff" : "#5C3A3C",
                                            }}
                                        >
                                            <img
                                                src={obj.archivo}
                                                alt=""
                                                style={{
                                                    width: "18px",
                                                    height: "18px",
                                                    objectFit: "contain",
                                                }}
                                            />
                                            <span>{obj.etiqueta}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            <textarea
                                rows={2}
                                value={mensaje}
                                onChange={(e) => setMensaje(e.target.value)}
                                placeholder="Escribe una dedicatoria para Mary (opcional)..."
                                style={{
                                    width: "100%",
                                    padding: "0.75rem",
                                    borderRadius: "0.75rem",
                                    border: `1px solid ${estiloColores.rosaRubor}`,
                                    backgroundColor: "#ffffff",
                                    fontSize: "0.9rem",
                                    marginBottom: "1rem",
                                    fontFamily: "inherit",
                                }}
                            />
                            <div style={{ marginBottom: "1.25rem" }}>
                                <button
                                    type="button"
                                    onClick={() => setPermitirPublicar(!permitirPublicar)}
                                    style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "7px",
                                        padding: "6px 14px",
                                        borderRadius: "999px",
                                        fontSize: "0.82rem",
                                        border: `1px solid ${estiloColores.rosaRubor}`,
                                        backgroundColor: estiloColores.blancoHueso,
                                        color: "#5C3A3C",
                                        cursor: "pointer",
                                    }}
                                >
                                    {permitirPublicar ? (
                                        <>
                                            <Globe size={14} color={estiloColores.doradoChampagne} />
                                            <span>Permitir que Mary la publique en la galería</span>
                                        </>
                                    ) : (
                                        <>
                                            <Lock size={14} color={estiloColores.paloDeRosa} />
                                            <span>Solo privada para Mary</span>
                                        </>
                                    )}
                                </button>
                            </div>

                            <div
                                style={{
                                    display: "flex",
                                    gap: "0.75rem",
                                    justifyContent: "center",
                                    flexWrap: "wrap",
                                }}
                            >
                                <button
                                    type="button"
                                    onClick={() => {
                                        setImagenOriginal(null);
                                        setFotoBaseUrl("");
                                        setObjetosColocados([]);
                                        setObjetoSeleccionadoUid(null);
                                    }}
                                    style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "6px",
                                        padding: "10px 18px",
                                        borderRadius: "999px",
                                        border: `1px solid ${estiloColores.rosaRubor}`,
                                        backgroundColor: "#ffffff",
                                        color: "#78716c",
                                        fontSize: "0.88rem",
                                        cursor: "pointer",
                                    }}
                                >
                                    <RotateCcw size={15} />
                                    <span>Tomar otra</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => void manejarGuardarRecuerdo()}
                                    disabled={subiendo}
                                    style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "8px",
                                        background: `linear-gradient(135deg, ${estiloColores.paloDeRosa}, #bd8287)`,
                                        color: "#ffffff",
                                        border: `1.5px solid ${estiloColores.doradoChampagne}`,
                                        padding: "10px 24px",
                                        borderRadius: "999px",
                                        fontSize: "0.92rem",
                                        fontWeight: 700,
                                        cursor: subiendo ? "wait" : "pointer",
                                    }}
                                >
                                    <Send size={16} />
                                    <span>
                                        {subiendo ? "Guardando recuerdo..." : "Enviar recuerdo"}
                                    </span>
                                </button>
                            </div>
                        </div>
                    )}

                    {errorMsg && (
                        <p
                            style={{
                                color: "#b91c1c",
                                fontSize: "0.85rem",
                                marginTop: "0.85rem",
                            }}
                        >
                            {errorMsg}
                        </p>
                    )}

                    {enviadoOk && (
                        <div
                            style={{
                                marginTop: "1rem",
                                padding: "0.75rem",
                                borderRadius: "0.75rem",
                                backgroundColor: "#ffffff",
                                border: `1px solid ${estiloColores.doradoChampagne}`,
                                color: "#5C3A3C",
                                fontSize: "0.88rem",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                            }}
                        >
                            <CheckCircle2 size={17} color="#15803d" />
                            <span>
                                ¡Gracias! Tu foto y mensaje se enviaron con cariño a Mary.
                            </span>
                        </div>
                    )}
                </div>

                {cabinaFotos?.mostrarGaleriaPublica && galeriaAprobada.length > 0 && (
                    <div style={{ marginTop: "2.75rem" }}>
                        <h3
                            style={{
                                color: estiloColores.paloDeRosa,
                                fontFamily: "Georgia, serif",
                                fontSize: "1.45rem",
                                marginBottom: "1rem",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "8px",
                            }}
                        >
                            <ImageIcon size={19} color={estiloColores.doradoChampagne} />
                            <span>Muro de Recuerdos</span>
                        </h3>

                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
                                gap: "0.9rem",
                            }}
                        >
                            {galeriaAprobada.map((rec) => (
                                <div
                                    key={rec.id}
                                    style={{
                                        backgroundColor: estiloColores.cremaMarfil,
                                        border: `1px solid ${estiloColores.rosaRubor}`,
                                        borderRadius: "0.85rem",
                                        overflow: "hidden",
                                        textAlign: "left",
                                    }}
                                >
                                    <img
                                        src={rec.foto_url}
                                        alt={rec.nombre_familia}
                                        style={{
                                            width: "100%",
                                            height: "170px",
                                            objectFit: "cover",
                                        }}
                                    />
                                    <div style={{ padding: "0.6rem 0.75rem" }}>
                                        <strong
                                            style={{
                                                color: "#5C3A3C",
                                                fontSize: "0.82rem",
                                                display: "block",
                                            }}
                                        >
                                            {rec.nombre_familia}
                                        </strong>
                                        {rec.mensaje && (
                                            <p
                                                style={{
                                                    color: "#78716c",
                                                    fontSize: "0.78rem",
                                                    margin: "3px 0 0 0",
                                                }}
                                            >
                                                “{rec.mensaje}”
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
};

export default CabinaFotos;

