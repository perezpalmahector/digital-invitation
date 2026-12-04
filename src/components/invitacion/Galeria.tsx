import React, { useEffect, useRef, useState } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { invitacionConfig } from "../../config/invitacion.config";

export const Galeria: React.FC = () => {
    const { galeria, personalizacion, general } = invitacionConfig;
    const [fotoSeleccionada, setFotoSeleccionada] = useState<number | null>(null);
    const [visible, setVisible] = useState(false);
    const [cantidadVisible, setCantidadVisible] = useState(8);
    const [imagenesCargadas, setImagenesCargadas] = useState<Record<string, boolean>>({});
    const [cargandoModal, setCargandoModal] = useState(false);
    const seccionRef = useRef<HTMLElement | null>(null);

    const colores = {
        paloDeRosa: invitacionConfig.colores?.paloDeRosa ?? "#D59A9E",
        doradoChampagne: invitacionConfig.colores?.doradoChampagne ?? "#D4AF37",
        blancoHueso: invitacionConfig.colores?.blancoHueso ?? "#F9F6F0",
        rosaRubor: invitacionConfig.colores?.rosaRubor ?? "#F4C2C2",
        cremaMarfil: invitacionConfig.colores?.cremaMarfil ?? "#EFE6D5",
    };

    useEffect(() => {
        const elemento = seccionRef.current;
        if (!elemento) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.12 }
        );

        observer.observe(elemento);
        return () => observer.disconnect();
    }, []);

    if (
        !personalizacion.mostrarGaleria ||
        !galeria ||
        galeria.imagenes.length === 0
    ) {
        return null;
    }

    const rutasImagenes = galeria.imagenes.map(
        (nombre) => `${galeria.carpeta}/${nombre}`
    );

    const imagenesMostradas = rutasImagenes.slice(0, cantidadVisible);
    const hayMasFotos = cantidadVisible < rutasImagenes.length;

    const marcarComoCargada = (src: string) => {
        setImagenesCargadas((prev) => ({ ...prev, [src]: true }));
    };

    const abrirModal = (idx: number) => {
        setCargandoModal(true);
        setFotoSeleccionada(idx);
    };

    const anteriorFoto = () => {
        if (fotoSeleccionada === null) return;
        setCargandoModal(true);
        setFotoSeleccionada(
            fotoSeleccionada === 0
                ? rutasImagenes.length - 1
                : fotoSeleccionada - 1
        );
    };

    const siguienteFoto = () => {
        if (fotoSeleccionada === null) return;
        setCargandoModal(true);
        setFotoSeleccionada(
            fotoSeleccionada === rutasImagenes.length - 1
                ? 0
                : fotoSeleccionada + 1
        );
    };

    useEffect(() => {
        if (fotoSeleccionada === null) return;
        document.body.style.overflow = "hidden";

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setFotoSeleccionada(null);
            if (e.key === "ArrowLeft") anteriorFoto();
            if (e.key === "ArrowRight") siguienteFoto();
        };

        window.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [fotoSeleccionada]);

    return (
        <section
            ref={seccionRef}
            id="galeria"
            className={`gal-sec ${visible ? "gal-sec--activa" : ""}`}
            style={{
                backgroundColor: colores.cremaMarfil,
                padding: "4.5rem 1.25rem",
                textAlign: "center",
                overflow: "hidden",
            }}
        >
            <style>{`
                .gal-header {
                    opacity: 0;
                    transform: translateY(18px);
                    transition: opacity 0.8s ease, transform 0.8s ease;
                }
                .gal-sec--activa .gal-header {
                    opacity: 1;
                    transform: translateY(0);
                }

                .gal-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                    gap: 1.25rem;
                }
                @media (max-width: 600px) {
                    .gal-grid {
                        grid-template-columns: repeat(2, 1fr);
                        gap: 0.75rem;
                    }
                    .gal-img-wrap {
                        height: 190px !important;
                    }
                }

                .gal-marco {
                    opacity: 0;
                    transform: translateY(28px) rotate(-2deg) scale(0.96);
                    transition: opacity 0.75s cubic-bezier(0.22, 1, 0.36, 1),
                                transform 0.75s cubic-bezier(0.22, 1, 0.36, 1),
                                box-shadow 0.35s ease,
                                border-color 0.35s ease;
                }
                .gal-marco:nth-child(even) {
                    transform: translateY(28px) rotate(2deg) scale(0.96);
                }
                .gal-sec--activa .gal-marco {
                    opacity: 1;
                    transform: translateY(0) rotate(0deg) scale(1);
                }
                .gal-marco:hover {
                    transition-delay: 0s !important;
                    transform: translateY(-6px) !important;
                    border-color: ${colores.doradoChampagne} !important;
                    box-shadow: 0 14px 28px rgba(181, 115, 120, 0.2) !important;
                }

                .gal-img {
                    transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1),
                                filter 0.4s ease,
                                opacity 0.45s ease;
                }
                .gal-marco:hover .gal-img {
                    transform: scale(1.07);
                    filter: brightness(1.03);
                }

                .gal-skeleton {
                    background: linear-gradient(
                        90deg,
                        ${colores.cremaMarfil} 25%,
                        ${colores.blancoHueso} 50%,
                        ${colores.cremaMarfil} 75%
                    );
                    background-size: 200% 100%;
                    animation: galShimmer 1.4s infinite linear;
                }

                @keyframes galShimmer {
                    0% { background-position: 200% 0; }
                    100% { background-position: -200% 0; }
                }
                .gal-modal-fondo {
                    animation: galFadeFondo 0.3s ease forwards;
                }
                .gal-modal-foto {
                    animation: galZoomFoto 0.38s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                }
                .gal-modal-btn {
                    transition: transform 0.25s ease, background-color 0.25s ease, color 0.25s ease;
                }
                .gal-modal-btn:hover {
                    transform: scale(1.12);
                    background-color: ${colores.doradoChampagne} !important;
                    color: #ffffff !important;
                }

                @keyframes galFadeFondo {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes galZoomFoto {
                    from { opacity: 0; transform: scale(0.92); }
                    to { opacity: 1; transform: scale(1); }
                }
            `}</style>

            <div style={{ maxWidth: "960px", margin: "0 auto" }}>
                <div className="gal-header">
                    <span
                        style={{
                            color: colores.doradoChampagne,
                            textTransform: "uppercase",
                            letterSpacing: "0.18em",
                            fontSize: "0.75rem",
                            fontWeight: 600,
                        }}
                    >
                        Sesión Fotográfica
                    </span>

                    <h2
                        style={{
                            color: colores.paloDeRosa,
                            fontFamily: "Georgia, serif",
                            fontSize: "2rem",
                            marginTop: "0.5rem",
                            fontWeight: 500,
                        }}
                    >
                        Galería de Momentos
                    </h2>

                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            margin: "1.5rem 0 2.5rem 0",
                        }}
                    >
                        <span style={{ height: "1px", width: "64px", backgroundColor: colores.doradoChampagne }} />
                        <span style={{ margin: "0 12px", fontSize: "1.1rem", color: colores.doradoChampagne }}>✦</span>
                        <span style={{ height: "1px", width: "64px", backgroundColor: colores.doradoChampagne }} />
                    </div>
                </div>

                <div className="gal-grid">
                    {imagenesMostradas.map((src, idx) => {
                        const yaCargo = !!imagenesCargadas[src];

                        return (
                            <button
                                key={src}
                                type="button"
                                onClick={() => abrirModal(idx)}
                                className="gal-marco"
                                style={{
                                    padding: "8px",
                                    backgroundColor: colores.blancoHueso,
                                    border: `1px solid ${colores.rosaRubor}`,
                                    borderRadius: "0.85rem",
                                    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                                    cursor: "pointer",
                                    overflow: "hidden",
                                    transitionDelay: `${0.1 + (idx % 4) * 0.12}s`,
                                }}
                            >
                                <div
                                    className="gal-img-wrap"
                                    style={{
                                        position: "relative",
                                        width: "100%",
                                        height: "280px",
                                        borderRadius: "0.6rem",
                                        overflow: "hidden",
                                    }}
                                >
                                    {!yaCargo && (
                                        <div
                                            className="gal-skeleton"
                                            style={{
                                                position: "absolute",
                                                inset: 0,
                                                display: "flex",
                                                flexDirection: "column",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                gap: "6px",
                                                color: colores.paloDeRosa,
                                                fontSize: "0.8rem",
                                                fontWeight: 500,
                                                letterSpacing: "0.06em",
                                            }}
                                        >
                                            <span style={{ color: colores.doradoChampagne, fontSize: "1rem" }}>✦</span>
                                            <span>Cargando...</span>
                                        </div>
                                    )}

                                    <img
                                        src={src}
                                        alt={`Galería ${general.nombre} ${idx + 1}`}
                                        loading="lazy"
                                        decoding="async"
                                        onLoad={() => marcarComoCargada(src)}
                                        onError={() => marcarComoCargada(src)}
                                        className="gal-img"
                                        style={{
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                            display: "block",
                                            opacity: yaCargo ? 1 : 0,
                                        }}
                                    />
                                </div>
                            </button>
                        );
                    })}
                </div>
                {hayMasFotos && (
                    <div style={{ marginTop: "2.25rem" }}>
                        <button
                            type="button"
                            onClick={() =>
                                setCantidadVisible((prev) =>
                                    Math.min(prev + 9, rutasImagenes.length)
                                )
                            }
                            style={{
                                backgroundColor: colores.blancoHueso,
                                color: colores.paloDeRosa,
                                border: `1.5px solid ${colores.doradoChampagne}`,
                                padding: "0.75rem 2rem",
                                borderRadius: "999px",
                                fontSize: "0.9rem",
                                fontWeight: 600,
                                letterSpacing: "0.04em",
                                cursor: "pointer",
                                boxShadow: "0 4px 14px rgba(0,0,0,0.06)",
                            }}
                        >
                            Ver más momentos ({rutasImagenes.length - cantidadVisible} restantes)
                        </button>
                    </div>
                )}
            </div>

            {fotoSeleccionada !== null && (
                <div
                    onClick={() => setFotoSeleccionada(null)}
                    className="gal-modal-fondo"
                    style={{
                        position: "fixed",
                        inset: 0,
                        backgroundColor: "rgba(28, 25, 23, 0.9)",
                        zIndex: 9999,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "1rem",
                    }}
                >
                    <button
                        type="button"
                        onClick={() => setFotoSeleccionada(null)}
                        aria-label="Cerrar galería"
                        className="gal-modal-btn"
                        style={{
                            position: "absolute",
                            top: "20px",
                            right: "20px",
                            backgroundColor: colores.blancoHueso,
                            color: "#5C3A3C",
                            border: "none",
                            borderRadius: "50%",
                            width: "40px",
                            height: "40px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                            zIndex: 2,
                        }}
                    >
                        <X size={20} />
                    </button>

                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            anteriorFoto();
                        }}
                        aria-label="Foto anterior"
                        className="gal-modal-btn"
                        style={{
                            position: "absolute",
                            left: "16px",
                            backgroundColor: colores.blancoHueso,
                            color: "#5C3A3C",
                            border: "none",
                            borderRadius: "50%",
                            width: "40px",
                            height: "40px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                            zIndex: 2,
                        }}
                    >
                        <ChevronLeft size={22} />
                    </button>

                    {cargandoModal && (
                        <div
                            style={{
                                position: "absolute",
                                color: colores.blancoHueso,
                                fontSize: "0.9rem",
                                letterSpacing: "0.08em",
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                            }}
                        >
                            <span style={{ color: colores.doradoChampagne }}>✦</span>
                            <span>Cargando foto...</span>
                        </div>
                    )}

                    <img
                        key={fotoSeleccionada}
                        src={rutasImagenes[fotoSeleccionada]}
                        alt={`Foto ampliada ${fotoSeleccionada + 1}`}
                        onClick={(e) => e.stopPropagation()}
                        onLoad={() => setCargandoModal(false)}
                        onError={() => setCargandoModal(false)}
                        className="gal-modal-foto"
                        style={{
                            maxWidth: "88vw",
                            maxHeight: "82vh",
                            borderRadius: "0.75rem",
                            border: `2px solid ${colores.doradoChampagne}`,
                            objectFit: "contain",
                            opacity: cargandoModal ? 0.2 : 1,
                            transition: "opacity 0.25s ease",
                        }}
                    />

                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            siguienteFoto();
                        }}
                        aria-label="Foto siguiente"
                        className="gal-modal-btn"
                        style={{
                            position: "absolute",
                            right: "16px",
                            backgroundColor: colores.blancoHueso,
                            color: "#5C3A3C",
                            border: "none",
                            borderRadius: "50%",
                            width: "40px",
                            height: "40px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                            zIndex: 2,
                        }}
                    >
                        <ChevronRight size={22} />
                    </button>

                    <div
                        style={{
                            position: "absolute",
                            bottom: "18px",
                            color: colores.blancoHueso,
                            fontSize: "0.85rem",
                            letterSpacing: "0.1em",
                        }}
                    >
                        {fotoSeleccionada + 1} / {rutasImagenes.length}
                    </div>
                </div>
            )}
        </section>
    );
};

export default Galeria;
