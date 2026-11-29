import { useState } from "react";
import { Users, Camera } from "lucide-react";
import TablaFamilias from "../../components/admin/TablaFamilias";
import ModeracionRecuerdos from "../../components/admin/ModeracionRecuerdos";

const AdminPage = () => {
    const [pestana, setPestana] = useState<"familias" | "recuerdos">("familias");

    return (
        <main
            className="min-vh-100"
            style={{
                backgroundColor: "#F9F6F0",
            }}
        >
            <style>{`
        .admin-nav-wrapper {
          padding: 1.25rem 1rem 0.25rem 1rem;
          display: flex;
          justify-content: center;
        }

        .admin-nav-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px;
          border-radius: 9999px;
          background: linear-gradient(180deg, #ffffff 0%, #EFE6D5 100%);
          border: 1.5px solid #D4AF37;
          box-shadow: 0 6px 20px rgba(107, 73, 81, 0.12);
          flex-wrap: wrap;
          justify-content: center;
        }

        .admin-nav-tab {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 22px;
          border-radius: 9999px;
          border: 1px solid transparent;
          background: transparent;
          color: #6b4951;
          font-family: Georgia, serif;
          font-size: 0.94rem;
          font-weight: 600;
          letter-spacing: 0.02em;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .admin-nav-tab:hover:not(.admin-nav-tab--activa) {
          background-color: rgba(213, 154, 158, 0.14);
          color: #5C3A3C;
        }

        .admin-nav-tab--activa {
          background: linear-gradient(135deg, #D59A9E 0%, #bd8287 100%);
          color: #F9F6F0;
          border-color: #D4AF37;
          box-shadow: 0 4px 12px rgba(181, 115, 120, 0.35);
        }

        @media (max-width: 576px) {
          .admin-nav-pill {
            width: 100%;
            border-radius: 1rem;
          }
          .admin-nav-tab {
            flex: 1;
            justify-content: center;
            padding: 9px 12px;
            font-size: 0.86rem;
          }
        }
      `}</style>

            <div className="container-fluid admin-nav-wrapper">
                <nav
                    className="admin-nav-pill"
                    role="tablist"
                    aria-label="Secciones de administración"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={pestana === "familias"}
                        className={`admin-nav-tab ${pestana === "familias" ? "admin-nav-tab--activa" : ""
                            }`}
                        onClick={() => setPestana("familias")}
                    >
                        <Users size={17} strokeWidth={2.1} />
                        <span>Familias invitadas</span>
                    </button>

                    <button
                        type="button"
                        role="tab"
                        aria-selected={pestana === "recuerdos"}
                        className={`admin-nav-tab ${pestana === "recuerdos" ? "admin-nav-tab--activa" : ""
                            }`}
                        onClick={() => setPestana("recuerdos")}
                    >
                        <Camera size={17} strokeWidth={2.1} />
                        <span>Fotos y Recuerdos</span>
                    </button>
                </nav>
            </div>

            {pestana === "familias" ? <TablaFamilias /> : <ModeracionRecuerdos />}
        </main>
    );
};

export default AdminPage;
