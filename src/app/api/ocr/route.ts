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
        { error: "API key no configurada" },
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
      return NextResponse.json(
        { error: "Error al procesar la imagen con el modelo de vision" },
        { status: 500 }
      );
    }

    const data = await response.json();
    const text =
      data.choices?.[0]?.message?.content || "";

    return NextResponse.json({ text });
  } catch (error: any) {
    console.error("OCR error:", error);
    return NextResponse.json(
      { error: error.message || "Error interno del servidor" },
      { status: 500 }
    );
  }
}
