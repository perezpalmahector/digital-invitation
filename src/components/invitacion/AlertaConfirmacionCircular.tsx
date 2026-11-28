import React, { useEffect, useState } from "react";
import { BellRing } from "lucide-react";
import { invitacionConfig } from "../../config/invitacion.config";
import type { EstadoInvitacion } from "../../types/config/familia.types";

interface AlertaConfirmacionCircularProps {
    estadoFamilia?: EstadoInvitacion;
}

export const AlertaConfirmacionCircular: React.FC<AlertaConfirmacionCircularProps> = ({
    estadoFamilia,
}) => {
    const [expandido, setExpandido] = useState(true);
    const { contacto, personalizacion, colores } = invitacionConfig;

    // Muestra el aviso unos segundos al abrir y luego queda solo el círculo sutil
    useEffect(() => {
        const timer = window.setTimeout(() => {
            setExpandido(false);
        }, 4200);
        return () => window.clearTimeout(timer);
    }, []);

    if (
        !personalizacion.mostrarConfirmacion ||
        contacto.mostrarAlertaConfirmacion === false ||
        !contacto.fechaLimiteConfirmacion
    ) {
        return null;
    }

    // Solo se muestra si está "pendiente" o "enviada" (desaparece al confirmar o cancelar)
    if (estadoFamilia === "confirmada" || estadoFamilia === "cancelada") {
        return null;
    }

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const limite = new Date(`${contacto.fechaLimiteConfirmacion}T00:00:00`);
    const diffMs = limite.getTime() - hoy.getTime();
    const diasRestantes = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    const diasAnticipacion = contacto.diasAnticipacionAlerta ?? 5;

    if (diasRestantes > diasAnticipacion) {
        return null;
    }

    const fechaCorta = limite.toLocaleDateString("es-MX", {
        day: "numeric",
        month: "short",
    });

    const textoAviso =
        diasRestantes > 1
            ? `Faltan ${diasRestantes} días · Confirmar antes del ${fechaCorta}`
            : diasRestantes === 1
                ? `¡Mañana es el límite! · Confirmar asistencia`
                : diasRestantes === 0
                    ? `Hoy es el último día para confirmar`
                    : `Aún no has confirmado · Toca aquí`;

    const irAConfirmacion = () => {
        const seccion = document.getElementById("confirmacion");
        if (seccion) {
            seccion.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    const rosa = colores?.paloDeRosa ?? "#D59A9E";
    const dorado = colores?.doradoChampagne ?? "#D4AF37";
    const hueso = colores?.blancoHueso ?? "#F9F6F0";

    return (
        <div className="alerta-rsvp-wrapper">
            <style>{`
        .alerta-rsvp-wrapper {
          position: fixed;
          top: 52px;
          right: 14px;
          z-index: 59;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .alerta-rsvp-globo {
          background: linear-gradient(180deg, rgba(255,255,255,0.97) 0%, rgba(249,246,240,0.95) 100%);
          color: #6b4951;
          border: 1px solid ${dorado};
          border-radius: 999px;
          padding: 6px 13px;
          font-family: Georgia, serif;
          font-size: 11.5px;
          font-style: italic;
          white-space: nowrap;
          box-shadow: 0 4px 14px rgba(90, 60, 60, 0.16);
          cursor: pointer;
          animation: rsvpGloboEntrada 0.35s ease;
        }

        .alerta-rsvp-circulo {
          position: relative;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          border: 1.5px solid ${dorado};
          background: linear-gradient(135deg, ${hueso}, #ffffff);
          color: ${rosa};
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(181, 115, 120, 0.25);
          animation: rsvpCirculoPulso 2.6s ease-in-out infinite;
          transition: transform 0.25s ease;
        }

        .alerta-rsvp-circulo:hover {
          transform: scale(1.08);
        }

        .alerta-rsvp-badge {
          position: absolute;
          top: -2px;
          right: -2px;
          width: 15px;
          height: 15px;
          border-radius: 50%;
          background: linear-gradient(135deg, ${rosa}, #b87378);
          color: #ffffff;
          border: 1.5px solid #ffffff;
          font-size: 10px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          line-height: 1;
        }

        @keyframes rsvpCirculoPulso {
          0%, 100% {
            box-shadow: 0 4px 14px rgba(181, 115, 120, 0.25), 0 0 0 0 rgba(212, 175, 55, 0.45);
          }
          50% {
            box-shadow: 0 6px 18px rgba(181, 115, 120, 0.35), 0 0 0 7px rgba(212, 175, 55, 0);
          }
        }

        @keyframes rsvpGloboEntrada {
          from { opacity: 0; transform: translateX(8px); }
          to { opacity: 1; transform: translateX(0); }
        }

        @media (max-width: 819px) {
          .alerta-rsvp-wrapper {
            top: 44px;
            right: 10px;
          }
          .alerta-rsvp-circulo {
            width: 38px;
            height: 38px;
          }
          .alerta-rsvp-globo {
            font-size: 10.5px;
            padding: 5px 10px;
          }
        }
      `}</style>

            {expandido && (
                <button
                    type="button"
                    className="alerta-rsvp-globo"
                    onClick={irAConfirmacion}
                >
                    {textoAviso}
                </button>
            )}

            <button
                type="button"
                className="alerta-rsvp-circulo"
                onClick={() => {
                    if (!expandido) {
                        setExpandido(true);
                    } else {
                        irAConfirmacion();
                    }
                }}
                onMouseEnter={() => setExpandido(true)}
                aria-label="Confirmación de asistencia pendiente"
                title={textoAviso}
            >
                <BellRing size={18} strokeWidth={2.1} />
                <span className="alerta-rsvp-badge">!</span>
            </button>
        </div>
    );
};

export default AlertaConfirmacionCircular;
