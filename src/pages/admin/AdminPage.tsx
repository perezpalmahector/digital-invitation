import { useState } from "react";
import TablaFamilias from "../../components/admin/TablaFamilias";
import ModeracionRecuerdos from "../../components/admin/ModeracionRecuerdos";

const AdminPage = () => {
    const [pestana, setPestana] = useState<"familias" | "recuerdos">("familias");

    return (
        <main className="min-vh-100">
            <div className="container-fluid pt-3">
                <div
                    className="btn-group"
                    role="group"
                    aria-label="Secciones de administración"
                >
                    <button
                        type="button"
                        className={`btn ${pestana === "familias" ? "btn-dark" : "btn-outline-dark"}`}
                        onClick={() => setPestana("familias")}
                    >
                        Familias invitadas
                    </button>
                    <button
                        type="button"
                        className={`btn ${pestana === "recuerdos" ? "btn-dark" : "btn-outline-dark"}`}
                        onClick={() => setPestana("recuerdos")}
                    >
                        Fotos y Recuerdos
                    </button>
                </div>
            </div>

            {pestana === "familias" ? <TablaFamilias /> : <ModeracionRecuerdos />}
        </main>
    );
};

export default AdminPage;
