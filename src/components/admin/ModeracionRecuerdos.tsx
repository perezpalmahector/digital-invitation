import { useEffect, useState } from "react";
import {
    CheckCircle2,
    EyeOff,
    Trash2,
    RefreshCw,
    Camera,
    Lock,
    Globe,
    Download,
} from "lucide-react";
import {
    cambiarAprobacionRecuerdo,
    eliminarRecuerdoAdmin,
    obtenerTodosLosRecuerdosAdmin,
    type RecuerdoFoto,
} from "../../services/recuerdos.service";

const ModeracionRecuerdos = () => {
    const [recuerdos, setRecuerdos] = useState<RecuerdoFoto[]>([]);
    const [cargando, setCargando] = useState(true);
    const [procesandoId, setProcesandoId] = useState("");
    const [error, setError] = useState("");

    const cargar = async () => {
        try {
            setCargando(true);
            setError("");
            const datos = await obtenerTodosLosRecuerdosAdmin();
            setRecuerdos(datos);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Error al cargar fotos.");
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        void cargar();
    }, []);

    const alternarAprobacion = async (rec: RecuerdoFoto) => {
        try {
            setProcesandoId(rec.id);
            await cambiarAprobacionRecuerdo(rec.id, !rec.aprobada);
            setRecuerdos((prev) =>
                prev.map((item) =>
                    item.id === rec.id ? { ...item, aprobada: !rec.aprobada } : item
                )
            );
        } catch (err) {
            alert(err instanceof Error ? err.message : "No se pudo actualizar.");
        } finally {
            setProcesandoId("");
        }
    };

    const borrar = async (rec: RecuerdoFoto) => {
        if (
            !window.confirm(
                `¿Eliminar definitivamente la foto de ${rec.nombre_familia}?`
            )
        ) {
            return;
        }
        try {
            setProcesandoId(rec.id);
            await eliminarRecuerdoAdmin(rec.id);
            setRecuerdos((prev) => prev.filter((item) => item.id !== rec.id));
        } catch (err) {
            alert(err instanceof Error ? err.message : "No se pudo eliminar.");
        } finally {
            setProcesandoId("");
        }
    };
    return (
        <section className="container-fluid py-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                <div>
                    <h3 style={{ color: "#6b4951", fontFamily: "Georgia, serif", margin: 0 }}>
                        <Camera size={22} className="me-2" style={{ color: "#D4AF37" }} />
                        Moderación de Recuerdos Fotográficos ({recuerdos.length})
                    </h3>
                    <small className="text-muted">
                        Aprueba las fotos que aparecerán en el Muro de Recuerdos de la invitación.
                    </small>
                </div>

                <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-2"
                    onClick={() => void cargar()}
                    disabled={cargando}
                >
                    <RefreshCw size={15} className={cargando ? "spin" : ""} />
                    <span>Actualizar fotos</span>
                </button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {!cargando && recuerdos.length === 0 && (
                <div className="alert alert-light border text-center py-4">
                    Aún no se han recibido fotos de invitados.
                </div>
            )}

            <div className="row g-3">
                {recuerdos.map((rec) => (
                    <div key={rec.id} className="col-12 col-sm-6 col-md-4 col-lg-3">
                        <div
                            className="card h-100 shadow-sm"
                            style={{
                                borderColor: rec.aprobada ? "#D4AF37" : "#e5e7eb",
                                borderWidth: rec.aprobada ? "2px" : "1px",
                            }}
                        >
                            <img
                                src={rec.foto_url}
                                alt={rec.nombre_familia}
                                style={{ height: "230px", objectFit: "cover" }}
                                className="card-img-top"
                            />
                            <div className="card-body d-flex flex-column">
                                <div className="d-flex justify-content-between align-items-start gap-1 mb-1">
                                    <strong style={{ color: "#5C3A3C", fontSize: "0.92rem" }}>
                                        {rec.nombre_familia}
                                    </strong>
                                    <span
                                        className={`badge ${rec.aprobada ? "bg-success" : "bg-secondary"
                                            }`}
                                    >
                                        {rec.aprobada ? "Publicada" : "Oculta"}
                                    </span>
                                </div>

                                <small className="text-muted d-block mb-2">
                                    {rec.es_publica_solicitada ? (
                                        <span className="text-success">
                                            <Globe size={12} className="me-1" />
                                            Invitado autorizó publicar
                                        </span>
                                    ) : (
                                        <span className="text-warning">
                                            <Lock size={12} className="me-1" />
                                            Pidió mantenerla privada
                                        </span>
                                    )}
                                </small>

                                {rec.mensaje && (
                                    <p className="small fst-italic text-secondary mb-3">
                                        “{rec.mensaje}”
                                    </p>
                                )}

                                <div className="mt-auto d-flex gap-2">
                                    <button
                                        type="button"
                                        disabled={procesandoId === rec.id}
                                        onClick={() => void alternarAprobacion(rec)}
                                        className={`btn btn-sm flex-grow-1 ${rec.aprobada ? "btn-outline-secondary" : "btn-success"
                                            }`}
                                    >
                                        {rec.aprobada ? (
                                            <>
                                                <EyeOff size={14} className="me-1" /> Ocultar
                                            </>
                                        ) : (
                                            <>
                                                <CheckCircle2 size={14} className="me-1" /> Aprobar
                                            </>
                                        )}
                                    </button>

                                    <a
                                        href={rec.foto_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        download
                                        className="btn btn-sm btn-outline-primary"
                                        title="Ver o descargar foto"
                                    >
                                        <Download size={14} />
                                    </a>

                                    <button
                                        type="button"
                                        disabled={procesandoId === rec.id}
                                        onClick={() => void borrar(rec)}
                                        className="btn btn-sm btn-outline-danger"
                                        title="Eliminar foto"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default ModeracionRecuerdos;
