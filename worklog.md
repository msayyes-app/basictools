---
Task ID: 1
Agent: Main
Task: Restructure app layout - home page without sidebar, tool pages with sidebar and title bar

Work Log:
- Read current page.tsx (927 lines) to understand existing code
- Read published site HTML from https://msayyesbasictools.space-z.ai/
- Identified that the published site shows home page WITHOUT sidebar, and sidebar only appears when navigating to a tool
- User specified: sidebar has "MSaYYeS" / "Basic Tools" with B and T in dark red (#a31515), other letters in white
- User specified: title bar shows active tool name with same B/T styling
- Rewrote page.tsx with conditional rendering:
  - When activeTool === null: Full-screen dark home page (no sidebar) with logo + 5 tool cards + Chat card
  - When activeTool !== null: Sidebar with logo + tool navigation + home button, plus title bar + tool content
- Fixed build error: `Home` function name conflicted with lucide-react `Home` icon import → renamed to `BasicToolsApp`
- Build successful, dev server running and serving pages correctly

Stage Summary:
- Home page: dark #1A2332 background, MSaYYeS gradient logo, "Basic Tools" with B/T in #a31515, 5 tool cards + Chat card, floating chat button
- Tool pages: Sidebar (#1A2332) with "MSaYYeS"/"Basic Tools" logo, tool navigation buttons, "Inicio" button at bottom
- Title bar: dark bar at top of content area showing tool name with first letter in #a31515
- All 4 tools preserved: Extractor, Comparador, Tablas, OCR
- Chat: floating button + popup iframe (https://msrapp-ai.space.z.ai/)
- All features preserved: Excel copy formatting, column colors, editable column names, OTROS splitting, hidden cols/rows
