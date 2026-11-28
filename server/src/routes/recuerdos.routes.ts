import { Router, type Request, type Response } from "express";

const router = Router();
const MAX_FOTOS_POR_FAMILIA = 5;

const getSupabaseConfig = () => {
  const url = (process.env.SUPABASE_URL || "").trim().replace(/\/$/, "");
  const key = (process.env.SUPABASE_SERVICE_KEY || "").trim();
  if (!url || !key) {
    throw new Error(
      "Faltan las variables SUPABASE_URL o SUPABASE_SERVICE_KEY.",
    );
  }
  return {
    url,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
    },
  };
};

// GET /api/recuerdos -> Solo fotos aprobadas (público en invitación)
router.get("/", async (_req: Request, res: Response) => {
  try {
    const { url, headers } = getSupabaseConfig();
    const response = await fetch(
      `${url}/rest/v1/recuerdos_fotos?aprobada=eq.true&order=created_at.desc&limit=30`,
      { method: "GET", headers },
    );
    const data = await response.json();
    return res.json({ success: true, data: Array.isArray(data) ? data : [] });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Error interno.",
    });
  }
});

// GET /api/recuerdos/admin -> Todas las fotos para moderación de Mary
router.get("/admin", async (_req: Request, res: Response) => {
  try {
    const { url, headers } = getSupabaseConfig();
    const response = await fetch(
      `${url}/rest/v1/recuerdos_fotos?order=created_at.desc`,
      { method: "GET", headers },
    );
    const data = await response.json();
    return res.json({ success: true, data: Array.isArray(data) ? data : [] });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Error interno.",
    });
  }
});

// POST /api/recuerdos -> Valida familia, permiso y límite antes de subir
router.post("/", async (req: Request, res: Response) => {
  try {
    const {
      familiaId,
      nombreFamilia,
      mensaje,
      tematica,
      imagenBase64Jpeg,
      esPublicaSolicitada,
    } = req.body as {
      familiaId?: string;
      nombreFamilia?: string;
      mensaje?: string;
      tematica?: string;
      imagenBase64Jpeg?: string;
      esPublicaSolicitada?: boolean;
    };

    if (!imagenBase64Jpeg || !familiaId) {
      return res.status(400).json({
        success: false,
        message: "Falta la imagen o el identificador de familia.",
      });
    }

    const { url, headers } = getSupabaseConfig();

    // 1. Verificar que la familia exista y tenga permiso de subir fotos
    const resFam = await fetch(
      `${url}/rest/v1/familias?id=eq.${encodeURIComponent(familiaId)}&select=id,puedeSubirFotos`,
      { method: "GET", headers },
    );
    const familiasEncontradas = (await resFam.json()) as {
      id: string;
      puedeSubirFotos?: boolean;
    }[];

    if (
      !Array.isArray(familiasEncontradas) ||
      familiasEncontradas.length === 0
    ) {
      return res.status(403).json({
        success: false,
        message: "Invitación no autorizada para subir fotos.",
      });
    }

    if (familiasEncontradas.at(0)?.puedeSubirFotos === false) {
      return res.status(403).json({
        success: false,
        message: "La cabina de fotos está deshabilitada para esta familia.",
      });
    }

    // 2. Verificar límite máximo de fotos por familia
    const resConteo = await fetch(
      `${url}/rest/v1/recuerdos_fotos?familia_id=eq.${encodeURIComponent(familiaId)}&select=id`,
      { method: "GET", headers },
    );
    const fotosPrevias = (await resConteo.json()) as { id: string }[];
    if (
      Array.isArray(fotosPrevias) &&
      fotosPrevias.length >= MAX_FOTOS_POR_FAMILIA
    ) {
      return res.status(429).json({
        success: false,
        message: `Has alcanzado el límite de ${MAX_FOTOS_POR_FAMILIA} recuerdos por familia.`,
      });
    }

    // 3. Subir archivo a Storage
    const base64Limpio = imagenBase64Jpeg.replace(
      /^data:image\/\w+;base64,/,
      "",
    );
    const bufferImagen = Buffer.from(base64Limpio, "base64");
    const rutaArchivo = `${familiaId}/${Date.now()}.jpg`;

    const resStorage = await fetch(
      `${url}/storage/v1/object/recuerdos-mary/${rutaArchivo}`,
      {
        method: "POST",
        headers: { ...headers, "Content-Type": "image/jpeg" },
        body: bufferImagen,
      },
    );

    if (!resStorage.ok) {
      const detalle = await resStorage.text();
      return res.status(500).json({
        success: false,
        message: `Error al subir imagen: ${detalle}`,
      });
    }

    const fotoUrlPublica = `${url}/storage/v1/object/public/recuerdos-mary/${rutaArchivo}`;

    // 4. Insertar registro en tabla
    const resDb = await fetch(`${url}/rest/v1/recuerdos_fotos`, {
      method: "POST",
      headers: {
        ...headers,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        familia_id: familiaId,
        nombre_familia: nombreFamilia || "Invitado Especial",
        mensaje: mensaje?.trim() || null,
        tematica: tematica || "Natural",
        foto_url: fotoUrlPublica,
        es_publica_solicitada: Boolean(esPublicaSolicitada),
        aprobada: false,
      }),
    });

    if (!resDb.ok) {
      const detalle = await resDb.text();
      return res.status(500).json({
        success: false,
        message: `Error al guardar registro: ${detalle}`,
      });
    }

    const data = await resDb.json();
    return res.status(201).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Error interno.",
    });
  }
});
// PATCH /api/recuerdos/:id/aprobar -> Aprobar u ocultar foto desde /admin
router.patch("/:id/aprobar", async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id ?? "");
    const { aprobada } = req.body as { aprobada: boolean };
    const { url, headers } = getSupabaseConfig();

    const response = await fetch(
      `${url}/rest/v1/recuerdos_fotos?id=eq.${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: {
          ...headers,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({ aprobada: Boolean(aprobada) }),
      },
    );

    if (!response.ok) {
      const detalle = await response.text();
      return res.status(500).json({ success: false, message: detalle });
    }

    const data = await response.json();
    return res.json({ success: true, data });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Error al actualizar.",
    });
  }
});

// DELETE /api/recuerdos/:id -> Eliminar recuerdo indebido desde /admin
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id ?? "");
    const { url, headers } = getSupabaseConfig();

    const response = await fetch(
      `${url}/rest/v1/recuerdos_fotos?id=eq.${encodeURIComponent(id)}`,
      { method: "DELETE", headers },
    );

    if (!response.ok) {
      const detalle = await response.text();
      return res.status(500).json({ success: false, message: detalle });
    }

    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Error al eliminar.",
    });
  }
});

export default router;
