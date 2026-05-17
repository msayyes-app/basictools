import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";

// Cache the ZAI instance
let zaiInstance: InstanceType<typeof ZAI> | null = null;

async function getZAI() {
  if (!zaiInstance) {
    zaiInstance = await ZAI.create();
  }
  return zaiInstance;
}

export async function POST(req: NextRequest) {
  try {
    const { image } = await req.json();

    if (!image) {
      return NextResponse.json(
        { error: "No se proporciono imagen" },
        { status: 400 }
      );
    }

    const zai = await getZAI();

    const response = await zai.chat.completions.createVision({
      model: "glm-4v-plus",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Extrae todo el texto visible en esta imagen. Devuelve SOLO el texto extraido, sin explicaciones ni formato adicional. Mantén la estructura y las lineas tal como aparecen en la imagen.",
            },
            {
              type: "image_url",
              image_url: { url: image },
            },
          ],
        },
      ],
      thinking: { type: "disabled" },
    });

    const text = response.choices?.[0]?.message?.content || "";

    return NextResponse.json({ text });
  } catch (error: any) {
    console.error("OCR error:", error);

    let errorMsg =
      "Error al procesar la imagen. El OCR depende de un modelo de vision externo (GLM-4V) " +
      "que se ejecuta en servidores remotos. Si el servicio no esta disponible, no funcionara.";
    let errorType = "UNKNOWN_ERROR";

    const msg = (error.message || "").toLowerCase();

    if (
      msg.includes("config") ||
      msg.includes("api key") ||
      msg.includes("authentication") ||
      msg.includes("unauthorized") ||
      msg.includes("401") ||
      msg.includes("403")
    ) {
      errorMsg =
        "Error de autenticacion con el servicio de vision. La clave API no esta disponible o es invalida. " +
        "El OCR depende de un servicio externo que requiere configuracion en el servidor.";
      errorType = "AUTH_ERROR";
    } else if (msg.includes("rate") || msg.includes("429") || msg.includes("limit")) {
      errorMsg =
        "Demasiadas solicitudes. El modelo de vision externo tiene un limite de uso. Espera unos segundos e intenta de nuevo.";
      errorType = "RATE_LIMIT";
    } else if (msg.includes("503") || msg.includes("unavailable")) {
      errorMsg =
        "El servicio de vision no esta disponible temporalmente. Este es un servicio externo que puede tener intermitencias.";
      errorType = "SERVICE_DOWN";
    } else if (msg.includes("network") || msg.includes("fetch") || msg.includes("econnrefused")) {
      errorMsg =
        "Error de conexion con el servicio de vision. El OCR depende de un servicio externo que se ejecuta en servidores remotos. " +
        "Si no hay conexion o el servicio esta caido, no funcionara.";
      errorType = "CONNECTION_ERROR";
    } else if (msg.includes("图片") || msg.includes("image") || msg.includes("format")) {
      errorMsg =
        "Formato de imagen no valido. Asegurate de que la imagen sea PNG, JPEG, GIF o WebP y no sea demasiado grande.";
      errorType = "IMAGE_FORMAT_ERROR";
    } else if (msg.includes("quota") || msg.includes("billing")) {
      errorMsg =
        "Cuota del servicio de vision agotada. El modelo externo tiene limites de uso.";
      errorType = "QUOTA_ERROR";
    }

    return NextResponse.json({ error: errorMsg, errorType }, { status: 500 });
  }
}
