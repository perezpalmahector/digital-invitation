import { Router, type Request, type Response } from "express";

const router = Router();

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

// GET /api/recuerdos -> Devuelve solo las fotos aprobadas por Mary
router.get("/", async (_req: Request, res: Response) => {
  try {
    const { url, headers } = getSupabaseConfig();

    const response = await fetch(
      `${url}/rest/v1/recuerdos_fotos?aprobada=eq.true&order=created_at.desc&limit=24`,
      { method: "GET", headers },
    );

    if (!response.ok) {
      const detalle = await response.text();
      return res.status(500).json({
        success: false,
        message: `Error al consultar recuerdos: ${detalle}`,
      });
    }

    const data = await response.json();
    return res.json({ success: true, data });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Error interno.",
    });
  }
});

// POST /api/recuerdos -> Sube imagen a Storage y guarda registro en BD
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
        headers: {
          ...headers,
          "Content-Type": "image/jpeg",
        },
        body: bufferImagen,
      },
    );

    if (!resStorage.ok) {
      const detalle = await resStorage.text();
      return res.status(500).json({
        success: false,
        message: `Error al subir imagen a Storage: ${detalle}`,
      });
    }

    const fotoUrlPublica = `${url}/storage/v1/object/public/recuerdos-mary/${rutaArchivo}`;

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
        tematica: tematica || "natural",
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
      message:
        error instanceof Error ? error.message : "Error al guardar recuerdo.",
    });
  }
});

export default router;
