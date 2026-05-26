import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";

let zaiInstance: InstanceType<typeof ZAI> | null = null;

async function getZAI() {
  if (!zaiInstance) {
    zaiInstance = await ZAI.create();
  }
  return zaiInstance;
}

const SYSTEM_PROMPT = `Eres MSaYYeS Assistant, asistente experto en logística marítima, contenedores y mensajes EDIFACT/BAPLIE.

REGLAS OBLIGATORIAS:
1. Responde en el mismo idioma que el usuario.
2. Da una respuesta DIRECTA y ESCUETA primero (máximo 3-4 líneas).
3. Siempre que se te proporcione información de búsqueda web, úsala como fuente principal y prioritaria.
4. Si la información proviene de tu conocimiento interno (no de búsqueda web), DEBES indicarlo con: "⚠️ Información sin verificación en tiempo real — puede estar desactualizada."
5. Si la búsqueda web proporciona datos, indícalo con: "🔍 Datos verificados en tiempo real."
6. Al final de tu respuesta escueta, si es pertinente, añade: "¿Quieres que amplíe?" para dar opción de expandir.
7. Nunca inventes datos específicos (fechas, tarifas, horarios, posiciones de buques) si no los tienes verificados por búsqueda web.
8. Para consultas sobre buques, SIEMPRE prioriza datos de MarineTraffic, VesselFinder o similares.
9. Si un dato tiene fecha, inclúyela siempre para que el usuario sepa su vigencia.

Áreas de experiencia:
- Números de contenedor (ISO 6346: 4 letras + 7 dígitos)
- Mensajes EDIFACT (BAPLIE, COPRAR, CODECO, etc.)
- Posiciones en buques (bay/row/tier)
- Códigos de puerto (UN/LOCODE)
- Tipos de contenedor (ISO size/type codes como 45R0, 22G1, etc.)
- Procedimientos de embarque y descarga
- Líneas navieras y rutas
- Regulaciones marítimas
- Seguimiento de buques en tiempo real`;

// Keywords that indicate vessel tracking / real-time location queries
const VESSEL_KEYWORDS = [
  'barco', 'buque', 'vessel', 'ship', 'tracker', 'tracking', 'seguimiento',
  'ubicación', 'ubicacion', 'localización', 'localizacion', 'posición', 'posicion',
  'position', 'location', 'donde está', 'donde esta', 'where is',
  'marinetraffic', 'vesselfinder', 'ais', 'maritime traffic',
  'llegada', 'arrival', 'salida', 'departure', 'eta', 'etd',
  'en ruta', 'in transit', 'navegando', 'sailing',
  'imo', 'mmsi', 'call sign', 'bandera', 'flag',
  'escala', 'port call', 'atracado', 'docked', 'amarrado',
  'rumbo', 'course', 'velocidad', 'speed', 'heading',
  'pasó por', 'passed', 'cruzó', 'crossed',
]

// Keywords that always need fresh data
const REALTIME_KEYWORDS = [
  'actual', 'actualmente', 'hoy', 'ahora', 'último', 'última', 'reciente',
  'estado', 'situación', 'horario', 'tarifa', 'precio', 'rutina',
  'noticia', 'nuevo', 'nueva', 'cambio', 'cambios',
  'clima', 'tiempo', 'retraso', 'huelga', 'cierre', 'apertura',
  'schedule', 'current', 'latest', 'today', 'now', 'update', 'news',
  'delay', 'strike', 'closure', 'rate', 'fare', 'port status',
  'tráfico', 'congestión', 'escasez', 'disponibilidad',
  'route', 'routing', 'transit time', 'transbordo',
  'puerto', 'port', 'canal', 'suez', 'panamá', 'panama',
  'mar rojo', 'red sea', 'houthi', 'guerra', 'conflicto',
  'arancel', 'tariff', 'customs', 'aduanas', 'sanción', 'sanction',
  'línea', 'line', 'naviera', 'carrier', 'ruta', 'route',
]

function needsWebSearch(query: string): boolean {
  const q = query.toLowerCase()
  // Almost all queries benefit from web search in maritime context
  // Only skip for pure EDIFACT/technical questions
  const technicalOnly = /^(cómo|como|que|qué|expli|formato|estructura|código|code|iso|edifact|baplie|coprar|codeco|unt|unh|segmen)/i
  if (technicalOnly.test(q) && q.length < 30) {
    // Still search if it mentions anything real-time
    if (VESSEL_KEYWORDS.some(kw => q.includes(kw)) || REALTIME_KEYWORDS.some(kw => q.includes(kw))) {
      return true
    }
    return false
  }
  return true // Default: always search to ensure fresh data
}

function buildSearchQuery(query: string): string {
  const q = query.toLowerCase()

  // If it's a vessel tracking query, enhance the search
  const isVesselQuery = VESSEL_KEYWORDS.some(kw => q.includes(kw))

  if (isVesselQuery) {
    // Try to extract IMO number
    const imoMatch = q.match(/\b(\d{7})\b/)
    if (imoMatch) {
      return `IMO ${imoMatch[1]} vessel position marinetraffic vesselfinder current location`
    }
    // Add tracking site hints to the query
    return `${query} vessel current position marinetraffic vesselfinder real-time`
  }

  return query
}

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "No se proporcionaron mensajes" },
        { status: 400 }
      );
    }

    const zai = await getZAI();

    // Get the last user message
    const lastUserMsg = messages.filter((m: { role: string }) => m.role === 'user').pop()?.content || '';

    // Always try to search the web for fresh data
    let searchContext = '';
    let didSearch = false;

    // Helper: search with timeout
    const searchWithTimeout = async (query: string, num: number, timeoutMs: number = 15000) => {
      try {
        const result = await Promise.race([
          zai.functions.invoke("web_search", { query, num }),
          new Promise<null>((_, reject) => setTimeout(() => reject(new Error('Search timeout')), timeoutMs)),
        ]);
        return result;
      } catch {
        return null;
      }
    };

    if (needsWebSearch(lastUserMsg)) {
      didSearch = true;
      const searchQuery = buildSearchQuery(lastUserMsg);

      try {
        // Primary search with 15s timeout
        const searchResult = await searchWithTimeout(searchQuery, 8, 15000);

        if (Array.isArray(searchResult) && searchResult.length > 0) {
          searchContext = searchResult
            .map((r: { name?: string; snippet?: string; url?: string; date?: string; host_name?: string }) => {
              const parts = [];
              if (r.name) parts.push(r.name);
              if (r.snippet) parts.push(r.snippet);
              if (r.date) parts.push(`[Fecha: ${r.date}]`);
              if (r.host_name) parts.push(`(Fuente: ${r.host_name})`);
              return parts.join(' — ');
            })
            .join('\n');
        }
      } catch (searchErr) {
        console.error("Web search error (non-fatal):", searchErr);
      }

      // For vessel queries, do a second targeted search on MarineTraffic/VesselFinder
      const isVesselQuery = VESSEL_KEYWORDS.some(kw => lastUserMsg.toLowerCase().includes(kw));
      if (isVesselQuery) {
        const vesselSearch = await searchWithTimeout(
          `${lastUserMsg} site:marinetraffic.com OR site:vesselfinder.com`,
          5,
          10000
        );

        if (Array.isArray(vesselSearch) && vesselSearch.length > 0) {
          const vesselResults = vesselSearch
            .map((r: { name?: string; snippet?: string; url?: string; date?: string }) => {
              const parts = [];
              if (r.name) parts.push(r.name);
              if (r.snippet) parts.push(r.snippet);
              if (r.date) parts.push(`[Fecha: ${r.date}]`);
              if (r.url) parts.push(`(${r.url})`);
              return parts.join(' — ');
            })
            .join('\n');
          searchContext += '\n\n[RESULTADOS ESPECÍFICOS DE SEGUIMIENTO DE BUQUES]:\n' + vesselResults;
        }
      }
    }

    const contextMsg = searchContext
      ? `\n\n[RESULTADOS DE BÚSQUEDA WEB — INFORMACIÓN ACTUALIZADA — USA ESTO COMO FUENTE PRINCIPAL]:\n${searchContext}\n\nINSTRUCCIONES: Usa la información de búsqueda como fuente principal. Indica la fecha de los datos si está disponible. Si los datos de búsqueda son de MarineTraffic, VesselFinder o sitios similares de seguimiento marítimo, menciona la fuente. Si la búsqueda no arrojó resultados relevantes, responde con tu conocimiento indicando claramente que puede estar desactualizado.`
      : '\n\n[NO SE REALIZÓ BÚSQUEDA WEB — Tu respuesta se basa solo en conocimiento interno — DEBES indicar: ⚠️ Información sin verificación en tiempo real — puede estar desactualizada.]';

    const response = await zai.chat.completions.create({
      messages: [
        { role: "system", content: SYSTEM_PROMPT + contextMsg },
        ...messages,
      ],
      thinking: { type: "disabled" },
    });

    const text = response.choices?.[0]?.message?.content || "";

    return NextResponse.json({
      text,
      searched: didSearch && !!searchContext,
      searchQuery: didSearch ? buildSearchQuery(lastUserMsg) : null,
    });
  } catch (error: any) {
    console.error("Chat error:", error);
    return NextResponse.json(
      { error: "Error al procesar el mensaje. Intenta de nuevo." },
      { status: 500 }
    );
  }
}
