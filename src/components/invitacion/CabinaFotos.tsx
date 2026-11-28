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
}

type TematicaId = "natural" | "gala" | "pirata" | "corona" | "fiesta";

interface TematicaOpcion {
    id: TematicaId;
    etiqueta: string;
    emoji: string;
}

const TEMATICAS: TematicaOpcion[] = [
    { id: "natural", etiqueta: "Natural", emoji: "✨" },
    { id: "gala", etiqueta: "XVIII Gala", emoji: "👑" },
    { id: "pirata", etiqueta: "Pirata", emoji: "🏴‍☠️" },
    { id: "corona", etiqueta: "Realeza", emoji: "💎" },
    { id: "fiesta", etiqueta: "Fiesta VIP", emoji: "🥂" },
];

export const CabinaFotos: React.FC<CabinaFotosProps> = ({
    familiaId,
    nombreFamilia = "Invitado Especial",
}) => {
    const { cabinaFotos, general, colores } = invitacionConfig;
    const inputArchivoRef = useRef<HTMLInputElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const [imagenOriginal, setImagenOriginal] = useState<HTMLImageElement | null>(
        null
    );
    const [previewFinal, setPreviewFinal] = useState<string>("");
    const [tematica, setTematica] = useState<TematicaId>("gala");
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
    const tieneAcceso =
        habilitada && (!soloPruebas || listaPruebas.includes(idFamiliaActual));

    useEffect(() => {
        if (!tieneAcceso || !cabinaFotos?.mostrarGaleriaPublica) return;
        void obtenerRecuerdosAprobados().then(setGaleriaAprobada);
    }, [tieneAcceso, cabinaFotos?.mostrarGaleriaPublica]);

    useEffect(() => {
        if (!imagenOriginal || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const maxAncho = 1080;
        const escala = Math.min(1, maxAncho / imagenOriginal.width);
        const w = Math.round(imagenOriginal.width * escala);
        const h = Math.round(imagenOriginal.height * escala);

        canvas.width = w;
        canvas.height = h;

        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(imagenOriginal, 0, 0, w, h);

        if (tematica === "gala") {
            const margen = Math.round(w * 0.035);
            ctx.strokeStyle = "#D4AF37";
            ctx.lineWidth = Math.max(4, Math.round(w * 0.01));
            ctx.strokeRect(margen, margen, w - margen * 2, h - margen * 2);

            const bandaH = Math.round(h * 0.12);
            const grad = ctx.createLinearGradient(0, h - bandaH * 1.4, 0, h);
            grad.addColorStop(0, "rgba(92, 58, 60, 0)");
            grad.addColorStop(1, "rgba(92, 58, 60, 0.85)");
            ctx.fillStyle = grad;
            ctx.fillRect(0, h - bandaH * 1.4, w, bandaH * 1.4);

            ctx.fillStyle = "#F9F6F0";
            ctx.font = `italic ${Math.round(w * 0.048)}px Georgia, serif`;
            ctx.textAlign = "center";
            ctx.fillText(
                `✦ Mis XVIII Años · ${general.nombre} ✦`,
                w / 2,
                h - Math.round(bandaH * 0.42)
            );
        } else if (tematica === "pirata") {
            ctx.fillStyle = "rgba(180, 130, 70, 0.14)";
            ctx.fillRect(0, 0, w, h);

            ctx.strokeStyle = "#5C3A21";
            ctx.lineWidth = Math.max(8, Math.round(w * 0.022));
            ctx.strokeRect(0, 0, w, h);

            ctx.font = `${Math.round(w * 0.22)}px serif`;
            ctx.textAlign = "center";
            ctx.fillText("🏴‍☠️", w * 0.82, h * 0.18);
            ctx.fillText("🦜", w * 0.16, h * 0.88);

            ctx.fillStyle = "#FFF8E7";
            ctx.strokeStyle = "#3E2723";
            ctx.lineWidth = Math.max(3, Math.round(w * 0.008));
            ctx.font = `bold ${Math.round(w * 0.046)}px Georgia, serif`;
            const textoPirata = `¡Tripulación de ${general.nombre}!`;
            ctx.strokeText(textoPirata, w / 2, h - Math.round(h * 0.05));
            ctx.fillText(textoPirata, w / 2, h - Math.round(h * 0.05));
        } else if (tematica === "corona") {
            ctx.font = `${Math.round(w * 0.22)}px serif`;
            ctx.textAlign = "center";
            ctx.fillText("👑", w / 2, h * 0.17);

            ctx.font = `${Math.round(w * 0.11)}px serif`;
            ctx.fillText("✨", w * 0.18, h * 0.22);
            ctx.fillText("✨", w * 0.82, h * 0.22);

            ctx.strokeStyle = "#D4AF37";
            ctx.lineWidth = Math.max(5, Math.round(w * 0.012));
            ctx.strokeRect(12, 12, w - 24, h - 24);
        } else if (tematica === "fiesta") {
            ctx.font = `${Math.round(w * 0.2)}px serif`;
            ctx.textAlign = "center";
            ctx.fillText("🕶️", w / 2, h * 0.44);
            ctx.font = `${Math.round(w * 0.13)}px serif`;
            ctx.fillText("🥂", w * 0.16, h * 0.88);
            ctx.fillText("🎉", w * 0.84, h * 0.88);
        }

        setPreviewFinal(canvas.toDataURL("image/jpeg", 0.82));
    }, [imagenOriginal, tematica, general.nombre]);

    if (!tieneAcceso) {
        return null;
    }

    const manejarSeleccionFoto = (e: React.ChangeEvent<HTMLInputElement>) => {
        const archivo = e.target.files?.[0];
        if (!archivo) return;

        setErrorMsg("");
        setEnviadoOk(false);

        const lector = new FileReader();
        lector.onload = () => {
            const img = new Image();
            img.onload = () => setImagenOriginal(img);
            img.src = lector.result as string;
        };
        lector.readAsDataURL(archivo);
    };

    const manejarGuardarRecuerdo = async () => {
        if (!previewFinal || subiendo) return;

        try {
            setSubiendo(true);
            setErrorMsg("");

            await subirRecuerdoFoto({
                familiaId: idFamiliaActual || "INVITADO",
                nombreFamilia,
                mensaje,
                tematica,
                imagenBase64Jpeg: previewFinal,
                esPublicaSolicitada: permitirPublicar,
            });

            setEnviadoOk(true);
            setImagenOriginal(null);
            setPreviewFinal("");
            setMensaje("");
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

                    {!previewFinal ? (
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
                                style={{
                                    maxWidth: "340px",
                                    margin: "0 auto 1.25rem auto",
                                    borderRadius: "0.85rem",
                                    overflow: "hidden",
                                    border: `2px solid ${estiloColores.doradoChampagne}`,
                                    boxShadow: "0 8px 22px rgba(90,60,60,0.16)",
                                }}
                            >
                                <img
                                    src={previewFinal}
                                    alt="Vista previa de recuerdo"
                                    style={{ width: "100%", display: "block" }}
                                />
                            </div>

                            <p
                                style={{
                                    color: "#5C3A3C",
                                    fontSize: "0.85rem",
                                    fontWeight: 600,
                                    marginBottom: "0.5rem",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: "5px",
                                }}
                            >
                                <Sparkles size={15} color={estiloColores.doradoChampagne} />
                                <span>Elige una temática para tu foto:</span>
                            </p>

                            <div
                                style={{
                                    display: "flex",
                                    gap: "0.5rem",
                                    justifyContent: "center",
                                    flexWrap: "wrap",
                                    marginBottom: "1.25rem",
                                }}
                            >
                                {TEMATICAS.map((item) => {
                                    const activa = tematica === item.id;
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setTematica(item.id)}
                                            style={{
                                                padding: "7px 14px",
                                                borderRadius: "999px",
                                                fontSize: "0.85rem",
                                                fontWeight: 600,
                                                cursor: "pointer",
                                                border: `1px solid ${estiloColores.doradoChampagne}`,
                                                backgroundColor: activa
                                                    ? estiloColores.paloDeRosa
                                                    : estiloColores.blancoHueso,
                                                color: activa ? "#ffffff" : "#5C3A3C",
                                            }}
                                        >
                                            {item.emoji} {item.etiqueta}
                                        </button>
                                    );
                                })}
                            </div>
                            <textarea
                                rows={2}
                                value={mensaje}
                                onChange={(e) => setMensaje(e.target.value)}
                                placeholder={`Escribe una dedicatoria para ${general.nombre} (opcional)...`}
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
                                        setPreviewFinal("");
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
                                    <span>{subiendo ? "Guardando recuerdo..." : "Enviar recuerdo"}</span>
                                </button>
                            </div>
                        </div>
                    )}

                    {errorMsg && (
                        <p style={{ color: "#b91c1c", fontSize: "0.85rem", marginTop: "0.85rem" }}>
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
                            <span>¡Gracias! Tu foto y mensaje se enviaron con cariño a Mary.</span>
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
                                        style={{ width: "100%", height: "170px", objectFit: "cover" }}
                                    />
                                    <div style={{ padding: "0.6rem 0.75rem" }}>
                                        <strong style={{ color: "#5C3A3C", fontSize: "0.82rem", display: "block" }}>
                                            {rec.nombre_familia}
                                        </strong>
                                        {rec.mensaje && (
                                            <p style={{ color: "#78716c", fontSize: "0.78rem", margin: "3px 0 0 0" }}>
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
