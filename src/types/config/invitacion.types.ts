export interface InvitacionConfig {
  general: {
    slug: string;
    nombre: string;
    nombreCompleto: string;
    edad: number;
    tipoEvento: string;
    titulo: string;
    descripcion: string;
  };

  evento: {
    fecha: string;
    hora: string;
    zonaHoraria: string;
  };

  personalizacion: {
    tema: string;
    mostrarMenu: boolean;
    mostrarSobre: boolean;
    mostrarGaleria: boolean;
    mostrarVideo: boolean;
    mostrarMesaRegalos: boolean;
    mostrarConfirmacion: boolean;
    tieneReservacion: boolean;
  };

  contacto: {
    whatsapp: string;
    telefono: string;
    fechaLimiteConfirmacion: string;
    diasAnticipacionAlerta?: number;
    mostrarAlertaConfirmacion?: boolean;
  };

  multimedia: {
    portada: string;
    video: string;
    musica: string;
  };

  cabinaFotos?: {
    habilitada: boolean;
    soloFamiliasPrueba: boolean;
    familiasPruebaIds: string[];
    mostrarGaleriaPublica: boolean;
    titulo: string;
    subtitulo: string;
    maxFotosPorFamilia?: number;
    marcos?: {
      id: string;
      etiqueta: string;
      archivo: string;
    }[];
    objetos?: {
      id: string;
      etiqueta: string;
      archivo: string;
      escalaInicial?: number;
      posYInicial?: number;
    }[];
  };
}
