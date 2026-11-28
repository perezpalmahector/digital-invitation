export interface RecuerdoFoto {
  id: string;
  familia_id: string;
  nombre_familia: string;
  mensaje: string | null;
  tematica: string;
  foto_url: string;
  es_publica_solicitada: boolean;
  aprobada: boolean;
  created_at: string;
}

export interface NuevoRecuerdoInput {
  familiaId: string;
  nombreFamilia: string;
  mensaje: string;
  tematica: string;
  imagenBase64Jpeg: string;
  esPublicaSolicitada: boolean;
}

const API_RECUERDOS_URL = "/api/recuerdos";

export const subirRecuerdoFoto = async (
  datos: NuevoRecuerdoInput,
): Promise<void> => {
  const response = await fetch(API_RECUERDOS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });

  const resultado = await response.json();

  if (!response.ok || !resultado.success) {
    throw new Error(
      resultado.message || "No se pudo guardar el recuerdo fotográfico.",
    );
  }
};

export const obtenerRecuerdosAprobados = async (): Promise<RecuerdoFoto[]> => {
  try {
    const response = await fetch(API_RECUERDOS_URL);
    if (!response.ok) return [];
    const resultado = await response.json();
    return resultado.success && Array.isArray(resultado.data)
      ? (resultado.data as RecuerdoFoto[])
      : [];
  } catch {
    return [];
  }
};
export const obtenerTodosLosRecuerdosAdmin = async (): Promise<
  RecuerdoFoto[]
> => {
  const response = await fetch(`${API_RECUERDOS_URL}/admin`);
  const resultado = await response.json();
  if (!response.ok || !resultado.success) {
    throw new Error(resultado.message || "Error al consultar recuerdos.");
  }
  return Array.isArray(resultado.data)
    ? (resultado.data as RecuerdoFoto[])
    : [];
};

export const cambiarAprobacionRecuerdo = async (
  id: string,
  aprobada: boolean,
): Promise<void> => {
  const response = await fetch(
    `${API_RECUERDOS_URL}/${encodeURIComponent(id)}/aprobar`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ aprobada }),
    },
  );
  const resultado = await response.json();
  if (!response.ok || !resultado.success) {
    throw new Error(resultado.message || "No se pudo cambiar el estado.");
  }
};

export const eliminarRecuerdoAdmin = async (id: string): Promise<void> => {
  const response = await fetch(
    `${API_RECUERDOS_URL}/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
  const resultado = await response.json();
  if (!response.ok || !resultado.success) {
    throw new Error(resultado.message || "No se pudo eliminar el recuerdo.");
  }
};
