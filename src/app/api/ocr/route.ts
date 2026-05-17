import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { image } = await req.json();

    if (!image) {
      return NextResponse.json(
        { error: "No se proporciono imagen" },
        { status: 400 }
      );
    }

    // Use the VLM (Vision Language Model) to extract text from the image
    const ZAI_BASE = process.env.ZAI_API_BASE || "https://api.z.ai/v1";
    const ZAI_KEY = process.env.ZAI_API_KEY || process.env.OPENAI_API_KEY || "";

    if (!ZAI_KEY) {
      return NextResponse.json(
        {
          error:
            "Clave API no configurada. El OCR requiere una clave de API (ZAI_API_KEY) para funcionar. " +
            "Este servicio depende de un modelo de vision externo (GLM-4V) que procesa la imagen en servidores remotos. " +
            "Sin la clave, no es posible realizar el reconocimiento de texto.",
          errorType: "NO_API_KEY",
        },
        { status: 500 }
      );
    }

    const response = await fetch(`${ZAI_BASE}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${ZAI_KEY}`,
      },
      body: JSON.stringify({
        model: "glm-4v-flash",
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
        max_tokens: 4096,
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      console.error("VLM API error:", response.status, errText);

      let errorMsg = "Error al procesar la imagen con el modelo de vision.";
      let errorType = "API_ERROR";

      if (response.status === 401 || response.status === 403) {
        errorMsg =
          "Clave API invalida o sin permisos. El servicio OCR depende de una API externa (GLM-4V) que requiere autenticacion valida.";
        errorType = "AUTH_ERROR";
      } else if (response.status === 429) {
        errorMsg =
          "Demasiadas solicitudes. El modelo de vision externo tiene un limite de uso. Espera unos segundos e intenta de nuevo.";
        errorType = "RATE_LIMIT";
      } else if (response.status === 503) {
        errorMsg =
          "El servicio de vision no esta disponible temporalmente. Este es un servicio externo que puede tener intermitencias.";
        errorType = "SERVICE_DOWN";
      } else if (response.status >= 500) {
        errorMsg =
          "Error en el servidor del modelo de vision externo. El servicio puede estar experimentando problemas temporales.";
        errorType = "SERVER_ERROR";
      }

      return NextResponse.json({ error: errorMsg, errorType }, { status: 500 });
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || "";

    return NextResponse.json({ text });
  } catch (error: any) {
    console.error("OCR error:", error);
    return NextResponse.json(
      {
        error:
          "Error de conexion. El OCR depende de un servicio externo (modelo de vision GLM-4V) " +
          "que se ejecuta en servidores remotos. Si no hay conexion o el servicio esta caido, no funcionara.",
        errorType: "CONNECTION_ERROR",
      },
      { status: 500 }
    );
  }
}
