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
            <style>{`
        .recuerdos-btn-refresh {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 18px;
          border-radius: 9999px;
          background: linear-gradient(180deg, #ffffff 0%, #EFE6D5 100%);
          color: #6b4951;
          border: 1.5px solid #D4AF37;
          font-family: Georgia, serif;
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(107, 73, 81, 0.1);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .recuerdos-btn-refresh:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(107, 73, 81, 0.16);
        }
        .recuerdos-card {
          background-color: #ffffff;
          border-radius: 1rem;
          overflow: hidden;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .recuerdos-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 24px rgba(107, 73, 81, 0.14) !important;
        }
        .recuerdos-btn-aprobar {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 7px 14px;
          border-radius: 9999px;
          background: linear-gradient(135deg, #D59A9E 0%, #bd8287 100%);
          color: #F9F6F0;
          border: 1.5px solid #D4AF37;
          font-size: 0.83rem;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 3px 10px rgba(181, 115, 120, 0.28);
          transition: opacity 0.2s ease, transform 0.2s ease;
        }
        .recuerdos-btn-aprobar:hover:not(:disabled) {
          transform: translateY(-1px);
          opacity: 0.95;
        }
        .recuerdos-btn-ocultar {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 7px 14px;
          border-radius: 9999px;
          background-color: #EFE6D5;
          color: #6b4951;
          border: 1px solid #D4AF37;
          font-size: 0.83rem;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }
        .recuerdos-btn-ocultar:hover:not(:disabled) {
          background-color: #e6dac3;
        }
        .recuerdos-btn-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid #D4AF37;
          background-color: #F9F6F0;
          color: #6b4951;
          cursor: pointer;
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .recuerdos-btn-icon:hover:not(:disabled) {
          background-color: #EFE6D5;
          color: #5C3A3C;
        }
        .recuerdos-btn-icon--danger {
          border-color: #F4C2C2;
          background-color: #fff5f5;
          color: #b91c1c;
        }
        .recuerdos-btn-icon--danger:hover:not(:disabled) {
          background-color: #fee2e2;
          border-color: #ef4444;
        }
      `}</style>

            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                <div>
                    <h3 style={{ color: "#6b4951", fontFamily: "Georgia, serif", margin: 0 }}>
                        <Camera size={22} className="me-2" style={{ color: "#D4AF37" }} />
                        Moderación de Recuerdos Fotográficos ({recuerdos.length})
                    </h3>
                    <small style={{ color: "#78716c" }}>
                        Aprueba las fotos que aparecerán en el Muro de Recuerdos de la invitación.
                    </small>
                </div>

                <button
                    type="button"
                    className="recuerdos-btn-refresh"
                    onClick={() => void cargar()}
                    disabled={cargando}
                >
                    <RefreshCw size={15} className={cargando ? "spin" : ""} />
                    <span>{cargando ? "Actualizando..." : "Actualizar fotos"}</span>
                </button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {!cargando && recuerdos.length === 0 && (
                <div
                    className="text-center py-5 rounded-4"
                    style={{
                        backgroundColor: "#EFE6D5",
                        border: "1px solid #D4AF37",
                        color: "#6b4951",
                        fontFamily: "Georgia, serif",
                    }}
                >
                    Aún no se han recibido fotos de invitados.
                </div>
            )}

            <div className="row g-3">
                {recuerdos.map((rec) => (
                    <div key={rec.id} className="col-12 col-sm-6 col-md-4 col-lg-3">
                        <div
                            className="card h-100 shadow-sm recuerdos-card"
                            style={{
                                border: rec.aprobada
                                    ? "2px solid #D4AF37"
                                    : "1px solid #F4C2C2",
                            }}
                        >
                            <img
                                src={rec.foto_url}
                                alt={rec.nombre_familia}
                                style={{ height: "235px", objectFit: "cover" }}
                                className="card-img-top"
                            />
                            <div
                                className="card-body d-flex flex-column"
                                style={{ backgroundColor: "#F9F6F0" }}
                            >
                                <div className="d-flex justify-content-between align-items-start gap-1 mb-1">
                                    <strong
                                        style={{
                                            color: "#5C3A3C",
                                            fontFamily: "Georgia, serif",
                                            fontSize: "0.95rem",
                                        }}
                                    >
                                        {rec.nombre_familia}
                                    </strong>
                                    <span
                                        style={{
                                            padding: "3px 10px",
                                            borderRadius: "999px",
                                            fontSize: "0.72rem",
                                            fontWeight: 700,
                                            backgroundColor: rec.aprobada ? "#D59A9E" : "#EFE6D5",
                                            color: rec.aprobada ? "#ffffff" : "#6b4951",
                                            border: "1px solid #D4AF37",
                                        }}
                                    >
                                        {rec.aprobada ? "Publicada" : "Oculta"}
                                    </span>
                                </div>

                                <small className="d-block mb-2" style={{ fontSize: "0.78rem" }}>
                                    {rec.es_publica_solicitada ? (
                                        <span style={{ color: "#15803d", fontWeight: 600 }}>
                                            <Globe size={12} className="me-1" />
                                            Invitado autorizó publicar
                                        </span>
                                    ) : (
                                        <span style={{ color: "#b45309", fontWeight: 600 }}>
                                            <Lock size={12} className="me-1" />
                                            Pidió mantenerla privada
                                        </span>
                                    )}
                                </small>

                                {rec.mensaje && (
                                    <p
                                        className="small fst-italic mb-3"
                                        style={{ color: "#5C3A3C" }}
                                    >
                                        “{rec.mensaje}”
                                    </p>
                                )}

                                <div className="mt-auto d-flex align-items-center gap-2">
                                    <button
                                        type="button"
                                        disabled={procesandoId === rec.id}
                                        onClick={() => void alternarAprobacion(rec)}
                                        className={`flex-grow-1 ${rec.aprobada
                                                ? "recuerdos-btn-ocultar"
                                                : "recuerdos-btn-aprobar"
                                            }`}
                                    >
                                        {rec.aprobada ? (
                                            <>
                                                <EyeOff size={14} /> <span>Ocultar</span>
                                            </>
                                        ) : (
                                            <>
                                                <CheckCircle2 size={14} /> <span>Aprobar</span>
                                            </>
                                        )}
                                    </button>

                                    <a
                                        href={rec.foto_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        download
                                        className="recuerdos-btn-icon"
                                        title="Ver o descargar foto"
                                    >
                                        <Download size={15} />
                                    </a>

                                    <button
                                        type="button"
                                        disabled={procesandoId === rec.id}
                                        onClick={() => void borrar(rec)}
                                        className="recuerdos-btn-icon recuerdos-btn-icon--danger"
                                        title="Eliminar foto"
                                    >
                                        <Trash2 size={15} />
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
