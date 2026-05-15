'use client'

import { useState, useCallback, useMemo, useRef, useEffect } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { useToast } from '@/hooks/use-toast'
import {
  Copy,
  Check,
  Search,
  ArrowLeftRight,
  Container,
  Eraser,
  FileText,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Info,
  List,
  Type,
  ChevronDown,
  ChevronUp,
  Columns3,
  ArrowRightLeft,
  Table2,
  Tag,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react'

// ─── SHARED UTILS ─────────────────────────────
const CONTAINER_REGEX = /\b[A-Z]{4}\d{7}\b/gi

function extractContainers(text: string): string[] {
  const matches = text.match(CONTAINER_REGEX)
  if (!matches) return []
  const seen = new Set<string>()
  const unique: string[] = []
  for (const m of matches) {
    const upper = m.toUpperCase()
    if (!seen.has(upper)) { seen.add(upper); unique.push(upper) }
  }
  return unique
}

function sortContainers(containers: string[]): string[] {
  return [...containers].sort((a, b) => a.localeCompare(b))
}

type FormatMode = 'comma' | 'list'

function formatContainers(containers: string[], mode: FormatMode): string {
  const sorted = sortContainers(containers)
  return mode === 'comma' ? sorted.join(',') : sorted.join('\n')
}

/* ── Shared Components ── */
function FormatToggle({ mode, onChange }: { mode: FormatMode; onChange: (m: FormatMode) => void }) {
  return (
    <div className="flex bg-[#0F1A36] border border-[#1C2E52] rounded-md overflow-hidden">
      <button onClick={() => onChange('comma')} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all ${mode === 'comma' ? 'bg-[#162040] text-[#60A5FA] border-r border-[#1C2E52]' : 'text-[#4A5E80] hover:text-[#7A8EB0]'}`}>
        <Type className="h-3.5 w-3.5" /> Comas
      </button>
      <button onClick={() => onChange('list')} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all ${mode === 'list' ? 'bg-[#162040] text-[#60A5FA]' : 'text-[#4A5E80] hover:text-[#7A8EB0]'}`}>
        <List className="h-3.5 w-3.5" /> Lista
      </button>
    </div>
  )
}

function CopyButton({ containers, formatMode, label }: { containers: string[]; formatMode: FormatMode; label?: string }) {
  const [copied, setCopied] = useState(false)
  const { toast } = useToast()
  const handleCopy = useCallback(async () => {
    if (!containers.length) return
    try {
      await navigator.clipboard.writeText(formatContainers(containers, formatMode))
      setCopied(true)
      toast({ description: `${label || 'Contenedores'} copiados (${formatMode === 'comma' ? 'comas' : 'lista'})`, duration: 2000 })
      setTimeout(() => setCopied(false), 2000)
    } catch { toast({ description: 'Error al copiar', variant: 'destructive', duration: 2000 }) }
  }, [containers, formatMode, label, toast])
  return (
    <Button variant="outline" size="sm" onClick={handleCopy} disabled={!containers.length} className="border-[#1C2E52] hover:border-[#60A5FA] hover:text-[#60A5FA] text-[#7A8EB0] bg-[#162040] transition-all duration-200 text-xs h-7">
      {copied ? <Check className="h-3 w-3 mr-1" /> : <Copy className="h-3 w-3 mr-1" />} {copied ? 'Copiado' : 'Copiar'}
    </Button>
  )
}

function CopyableStatBox({ containers, label, color, borderColor, formatMode }: { containers: string[]; label: string; color: string; borderColor: string; formatMode: FormatMode }) {
  const [copied, setCopied] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const { toast } = useToast()
  const sorted = useMemo(() => sortContainers(containers), [containers])
  const displayText = formatMode === 'comma' ? sorted.join(',') : sorted.join('\n')
  const handleClick = useCallback(async () => {
    if (!containers.length) return
    try {
      await navigator.clipboard.writeText(formatContainers(containers, formatMode))
      setCopied(true)
      toast({ description: `${label} copiados (${formatMode === 'comma' ? 'comas' : 'lista'})`, duration: 2000 })
      setTimeout(() => setCopied(false), 2000)
    } catch { toast({ description: 'Error al copiar', variant: 'destructive', duration: 2000 }) }
    setExpanded(prev => !prev)
  }, [containers, label, formatMode, toast])
  return (
    <div className={`bg-[#0A1128] border ${borderColor} rounded-lg transition-all duration-200 ${containers.length > 0 ? '' : 'opacity-50'}`}>
      <button onClick={handleClick} className={`w-full p-3 text-center cursor-pointer transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] group relative ${containers.length > 0 ? '' : 'cursor-default'}`} disabled={containers.length === 0}>
        <div className={`text-2xl font-bold font-mono ${color} transition-all`}>{copied ? <Check className="h-5 w-5 mx-auto" /> : containers.length}</div>
        <div className="text-xs text-[#4A5E80] mt-1 flex items-center justify-center gap-1">{label}{containers.length > 0 && (expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />)}</div>
        {containers.length > 0 && !expanded && <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"><Copy className="h-3 w-3 text-[#4A5E80]" /></div>}
      </button>
      {expanded && containers.length > 0 && (
        <div className="px-3 pb-3 animate-fade-in-up">
          <div className={`bg-[#0F1A36] border ${borderColor} rounded-md p-3 font-mono text-xs ${color} break-all leading-relaxed select-all max-h-40 overflow-y-auto ${formatMode === 'list' ? 'whitespace-pre' : ''}`}>{displayText}</div>
        </div>
      )}
    </div>
  )
}

function ResultBox({ containers, title, icon, color, borderColor, bgColor, emptyMessage, emptyIcon: EmptyIcon, formatMode }: {
  containers: string[]; title: string; icon: React.ReactNode; color: string; borderColor: string; bgColor: string; emptyMessage: string; emptyIcon: React.ElementType; formatMode: FormatMode
}) {
  const sorted = useMemo(() => sortContainers(containers), [containers])
  const displayText = formatMode === 'comma' ? sorted.join(',') : sorted.join('\n')
  return (
    <Card className={`bg-[#0A1128] ${borderColor} shadow-none`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">{icon}<span className={color}>{title}</span><Badge variant="secondary" className={`${bgColor} ${color} ${borderColor} text-xs`}>{containers.length}</Badge></CardTitle>
          <CopyButton containers={containers} formatMode={formatMode} label={title} />
        </div>
      </CardHeader>
      <CardContent>
        {containers.length > 0 ? (
          <div className={`bg-[#0F1A36] border ${borderColor} rounded-md p-4 font-mono text-sm ${color} break-all leading-relaxed select-all ${formatMode === 'list' ? 'whitespace-pre' : ''}`}>{displayText}</div>
        ) : (
          <div className="flex items-center gap-2 text-[#4A5E80] text-sm py-3 justify-center"><EmptyIcon className="h-4 w-4" />{emptyMessage}</div>
        )}
      </CardContent>
    </Card>
  )
}

/* ════════════════════════════════════════════════
   EXTRACTOR
   ════════════════════════════════════════════════ */
function ContainerExtractor() {
  const [input, setInput] = useState('')
  const [formatMode, setFormatMode] = useState<FormatMode>('comma')
  const resultsRef = useRef<HTMLDivElement>(null)
  const prevInputLength = useRef(0)
  const containers = useMemo(() => extractContainers(input), [input])

  useEffect(() => {
    if (input.length > prevInputLength.current + 5 && containers.length > 0) resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    prevInputLength.current = input.length
  }, [input, containers.length])

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-full bg-[#60A5FA]/10 flex items-center justify-center"><Search className="h-5 w-5 text-[#60A5FA]" /></div>
        <div>
          <h2 className="text-lg font-bold text-[#E0E8F5]">Extractor de Contenedores</h2>
          <p className="text-sm text-[#7A8EB0]">Pega un texto y extrae automaticamente los numeros de contenedor (4 letras + 7 digitos)</p>
        </div>
      </div>
      {input && containers.length > 0 && (
        <div ref={resultsRef} className="animate-fade-in-up">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2"><Container className="h-4 w-4 text-[#7A8EB0]" /><span className="text-sm font-semibold text-[#7A8EB0]">Resultado</span><Badge variant="secondary" className="bg-[#60A5FA]/10 text-[#60A5FA] border-[#60A5FA]/20 text-xs ml-1">{containers.length} contenedor{containers.length !== 1 ? 'es' : ''}</Badge></div>
            <div className="flex items-center gap-2"><FormatToggle mode={formatMode} onChange={setFormatMode} /><CopyButton containers={containers} formatMode={formatMode} label="Contenedores" /></div>
          </div>
          <Card className="bg-[#0A1128] border-[#1C2E52] shadow-none"><CardContent className="pt-4"><div className={`bg-[#0F1A36] border border-[#1C2E52] rounded-md p-4 font-mono text-sm text-[#60A5FA] break-all leading-relaxed select-all ${formatMode === 'list' ? 'whitespace-pre' : ''}`}>{formatContainers(containers, formatMode)}</div></CardContent></Card>
        </div>
      )}
      {input && containers.length === 0 && (
        <div className="flex items-center gap-2 text-[#4A5E80] text-sm py-4 justify-center bg-[#0A1128] border border-[#1C2E52] rounded-lg animate-fade-in-up"><AlertCircle className="h-4 w-4" />No se encontraron numeros de contenedor en el texto</div>
      )}
      <Card className="bg-[#0A1128] border-[#1C2E52] shadow-none">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-[#7A8EB0] flex items-center gap-2"><FileText className="h-4 w-4" />Texto de entrada</CardTitle>
            {input && <Button variant="ghost" size="sm" onClick={() => setInput('')} className="text-[#4A5E80] hover:text-[#FF4444] hover:bg-transparent h-7 text-xs"><Eraser className="h-3 w-3 mr-1" />Limpiar</Button>}
          </div>
          <CardDescription className="text-xs text-[#4A5E80]">Pega aqui cualquier texto que contenga numeros de contenedor. Se detectaran automaticamente los patrones de 4 letras seguidas de 7 digitos (ej: MSKU1234567).</CardDescription>
        </CardHeader>
        <CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Pega aqui tu texto con numeros de contenedor...&#10;&#10;Ejemplo: Los contenedores MSKU1234567, TRLU7654321 y CSLO9876543 estan listos para embarque." className="min-h-[180px] bg-[#0F1A36] border-[#1C2E52] text-[#E0E8F5] placeholder:text-[#4A5E80] font-mono text-sm focus:border-[#60A5FA] focus:ring-[#60A5FA]/20 resize-y" /></CardContent>
      </Card>
      <div className="flex items-start gap-2 text-xs text-[#4A5E80] bg-[#0F1A36] border border-[#1C2E52] rounded-md p-3"><Info className="h-4 w-4 flex-shrink-0 mt-0.5" /><div><span className="font-semibold text-[#7A8EB0]">Formato ISO 6346:</span> Los numeros de contenedor siguen el patron de 4 letras (codigo del propietario + categoria) seguidas de 7 digitos (6 de serie + 1 digito de control). Ejemplo: <span className="font-mono text-[#60A5FA]">MSKU1234567</span></div></div>
    </div>
  )
}

/* ════════════════════════════════════════════════
   COMPARATOR
   ════════════════════════════════════════════════ */
function ContainerComparator() {
  const [listA, setListA] = useState('')
  const [listB, setListB] = useState('')
  const [formatMode, setFormatMode] = useState<FormatMode>('comma')
  const resultsRef = useRef<HTMLDivElement>(null)
  const prevALength = useRef(0)
  const prevBLength = useRef(0)
  const containersA = useMemo(() => extractContainers(listA), [listA])
  const containersB = useMemo(() => extractContainers(listB), [listB])
  const setA = useMemo(() => new Set(containersA), [containersA])
  const setB = useMemo(() => new Set(containersB), [containersB])
  const matches = useMemo(() => containersA.filter(c => setB.has(c)), [containersA, setB])
  const onlyInA = useMemo(() => containersA.filter(c => !setB.has(c)), [containersA, setB])
  const onlyInB = useMemo(() => containersB.filter(c => !setA.has(c)), [containersB, setA])
  const hasComparison = listA.trim() !== '' && listB.trim() !== ''

  useEffect(() => {
    const aPasted = listA.length > prevALength.current + 5
    const bPasted = listB.length > prevBLength.current + 5
    if ((aPasted || bPasted) && hasComparison) resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    prevALength.current = listA.length
    prevBLength.current = listB.length
  }, [listA, listB, hasComparison])

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-full bg-[#60A5FA]/10 flex items-center justify-center"><ArrowLeftRight className="h-5 w-5 text-[#60A5FA]" /></div>
        <div><h2 className="text-lg font-bold text-[#E0E8F5]">Comparador de Contenedores</h2><p className="text-sm text-[#7A8EB0]">Compara dos listas y detecta coincidencias y diferencias</p></div>
      </div>
      {hasComparison && (
        <div ref={resultsRef} className="space-y-4 animate-fade-in-up">
          <div className="flex items-center justify-between"><span className="text-sm font-semibold text-[#7A8EB0]">Formato de copia</span><FormatToggle mode={formatMode} onChange={setFormatMode} /></div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <CopyableStatBox containers={containersA} label="Lista A" color="text-[#60A5FA]" borderColor="border-[#1C2E52]" formatMode={formatMode} />
            <CopyableStatBox containers={containersB} label="Lista B" color="text-[#8B5CF6]" borderColor="border-[#1C2E52]" formatMode={formatMode} />
            <CopyableStatBox containers={matches} label="Coincidencias" color="text-[#00E5FF]" borderColor="border-[#00E5FF]/20" formatMode={formatMode} />
            <CopyableStatBox containers={[...onlyInA, ...onlyInB]} label="Diferencias" color="text-[#FF4444]" borderColor="border-[#FF4444]/20" formatMode={formatMode} />
          </div>
          <ResultBox containers={matches} title="Coincidencias" icon={<CheckCircle2 className="h-4 w-4 text-[#00E5FF]" />} color="text-[#00E5FF]" borderColor="border-[#00E5FF]/20" bgColor="bg-[#00E5FF]/10" emptyMessage="No hay coincidencias entre las dos listas" emptyIcon={XCircle} formatMode={formatMode} />
          <ResultBox containers={onlyInA} title="Solo en Lista A" icon={<ArrowRight className="h-4 w-4 text-[#60A5FA]" />} color="text-[#60A5FA]" borderColor="border-[#3B82F6]/20" bgColor="bg-[#3B82F6]/10" emptyMessage="Todos los contenedores de A estan en B" emptyIcon={CheckCircle2} formatMode={formatMode} />
          <ResultBox containers={onlyInB} title="Solo en Lista B" icon={<ArrowRight className="h-4 w-4 text-[#8B5CF6] rotate-180" />} color="text-[#8B5CF6]" borderColor="border-[#8B5CF6]/20" bgColor="bg-[#8B5CF6]/10" emptyMessage="Todos los contenedores de B estan en A" emptyIcon={CheckCircle2} formatMode={formatMode} />
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-[#0A1128] border-[#1C2E52] shadow-none">
          <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold text-[#7A8EB0] flex items-center gap-2"><span className="w-5 h-5 rounded bg-[#3B82F6]/20 text-[#60A5FA] text-xs font-bold flex items-center justify-center">A</span>Lista A</CardTitle></CardHeader>
          <CardContent><Textarea value={listA} onChange={(e) => setListA(e.target.value)} placeholder="Pega la primera lista de contenedores..." className="min-h-[160px] bg-[#0F1A36] border-[#1C2E52] text-[#E0E8F5] placeholder:text-[#4A5E80] font-mono text-sm focus:border-[#60A5FA] focus:ring-[#60A5FA]/20 resize-y" /></CardContent>
        </Card>
        <Card className="bg-[#0A1128] border-[#1C2E52] shadow-none">
          <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold text-[#7A8EB0] flex items-center gap-2"><span className="w-5 h-5 rounded bg-[#8B5CF6]/20 text-[#8B5FA5] text-xs font-bold flex items-center justify-center">B</span>Lista B</CardTitle></CardHeader>
          <CardContent><Textarea value={listB} onChange={(e) => setListB(e.target.value)} placeholder="Pega la segunda lista de contenedores..." className="min-h-[160px] bg-[#0F1A36] border-[#1C2E52] text-[#E0E8F5] placeholder:text-[#4A5E80] font-mono text-sm focus:border-[#60A5FA] focus:ring-[#60A5FA]/20 resize-y" /></CardContent>
        </Card>
      </div>
      {hasComparison && <div className="flex justify-end"><Button variant="ghost" size="sm" onClick={() => { setListA(''); setListB('') }} className="text-[#4A5E80] hover:text-[#FF4444] hover:bg-transparent text-xs"><Eraser className="h-3 w-3 mr-1" />Limpiar ambas listas</Button></div>}
      <div className="flex items-start gap-2 text-xs text-[#4A5E80] bg-[#0F1A36] border border-[#1C2E52] rounded-md p-3"><Info className="h-4 w-4 flex-shrink-0 mt-0.5" /><div>Haz clic en los cuadros de totales para copiar y ver el listado ordenado. Selecciona el formato de copia arriba.</div></div>
    </div>
  )
}

/* ════════════════════════════════════════════════
   PDF COLUMN SEPARATOR (Smart Context-Based)
   ════════════════════════════════════════════════ */

interface PdfToken {
  text: string
  start: number
}

interface PdfColumn {
  name: string
  type: string
  startPos: number
  boundaryEnd: number
  isExtra: boolean
  presence: number
}

function pdfTokenize(line: string): PdfToken[] {
  const tokens: PdfToken[] = []
  const re = /\S+/g
  let m
  while ((m = re.exec(line)) !== null) {
    tokens.push({ text: m[0], start: m.index })
  }
  return tokens
}

// Known column types - anything NOT matching these goes to EXTRA automatically
const KNOWN_COL_TYPES = ['container', 'position', 'weight', 'pod', 'pol', 'type', 'operator', 'vessel', 'voyage', 'booking', 'seal', 'dg', 'rf', 'hc']

// Header name patterns → column type
const COL_PATTERNS_PARTIAL: [RegExp, string][] = [
  [/CONTAINER|CNTR|CTN|EQUIPMENT/i, 'container'],
  [/POSITION|POS[^O]|BAY|ROW|SLOT|FROM|TO/i, 'position'],
  [/POD|DEST|DISCHARGE|FPOD|FDEST/i, 'pod'],
  [/POL|LOADING|ORIGIN/i, 'pol'],
  [/TYPE|SIZE|SZTP|TIPO/i, 'type'],
  [/WEIGHT|WGT|WT|KGS|PESO/i, 'weight'],
  [/DG|IMCO|IMO|HAZARD/i, 'dg'],
  [/RF|REEFER/i, 'rf'],
  [/HC|HIGH.*CUBE/i, 'hc'],
  [/VESSEL|SHIP|VSL/i, 'vessel'],
  [/VOYAGE|VOY/i, 'voyage'],
  [/BOOKING|BKG/i, 'booking'],
  [/SEAL|PRECINTO/i, 'seal'],
  [/OPERATOR|OPR|CARRIER/i, 'operator'],
]

// Value pattern validators per column type
function valueMatchesType(val: string, type: string): boolean {
  const v = val.trim()
  if (!v) return false
  switch (type) {
    case 'container': return /^[A-Z]{4}\d{7}$/i.test(v)
    case 'position': return /^\d{5,6}$/.test(v) || /^\d{2}[/-]\d{2}[/-]\d{2}$/.test(v)
    case 'weight': return /^\d{1,2}([.,]\d{1,2})?$/.test(v) && parseFloat(v.replace(',', '.')) <= 99
    case 'pod':
    case 'pol': return /^[A-Z]{2}[A-Z0-9]{2,3}$/i.test(v) && v.length === 5
    case 'type': return /^[24]\d[A-Z]{2}$/i.test(v) && v.length === 4
    case 'operator': return /^[A-Z]{3}$/i.test(v) && v.length === 3
    default: return false
  }
}

// Check if a single token matches ANY known shipping/container value pattern
// Tokens that DON'T match → automatically moved to OTROS extra column
function isKnownTokenPattern(token: string): boolean {
  const v = token.trim()
  if (!v) return false
  // Container: 4 letters + 7 digits (e.g. MSKU1234567)
  if (/^[A-Z]{4}\d{7}$/i.test(v)) return true
  // Position: 5-6 consecutive digits (e.g. 420302)
  if (/^\d{5,6}$/.test(v)) return true
  // Weight: 0-99 with optional 1-2 decimals (e.g. 25.50, 18.2)
  if (/^\d{1,2}([.,]\d{1,2})?$/.test(v) && parseFloat(v.replace(',', '.')) <= 99) return true
  // UN/LOCODE port: 5 chars like ESGVA, ESBCN
  if (/^[A-Z]{2}[A-Z0-9]{3}$/i.test(v) && v.length === 5) return true
  // Type/Size: 4 chars like 40HC, 20DV, 45RF
  if (/^[24]\d[A-Z]{2}$/i.test(v) && v.length === 4) return true
  // Operator: 3 uppercase letters like MSK, CMA, COS
  if (/^[A-Z]{3}$/i.test(v) && v.length === 3) return true
  // Nothing matched → unknown token → goes to OTROS
  return false
}

function pdfDetectColType(name: string, samples: string[]): string {
  const n = name.toUpperCase().trim()
  // 1) Check header name patterns
  for (const [pat, type] of COL_PATTERNS_PARTIAL) {
    if (pat.test(n)) return type
  }
  // 2) Check sample values against known patterns
  if (samples.length > 0) {
    const nonEmpty = samples.filter(s => s.trim())
    if (nonEmpty.length > 0) {
      // Container: 4 letters + 7 digits
      if (nonEmpty.some(s => /^[A-Z]{4}\d{7}$/i.test(s.trim()))) return 'container'
      // Position: 5-6 consecutive digits
      if (nonEmpty.some(s => /^\d{5,6}$/.test(s.trim()))) return 'position'
      // Weight: 0-40 with 1-2 decimals
      if (nonEmpty.filter(s => /^\d{1,2}([.,]\d{1,2})?$/.test(s.trim())).length > nonEmpty.length * 0.6) return 'weight'
      // UN/LOCODE (pod/pol): 5 chars like ESGVA
      if (nonEmpty.filter(s => /^[A-Z]{2}[A-Z0-9]{2,3}$/i.test(s.trim()) && s.trim().length === 5).length > nonEmpty.length * 0.6) return 'pod'
      // Type/Size: 4 chars like 40HC, 20DV
      if (nonEmpty.filter(s => /^[24]\d[A-Z]{2}$/i.test(s.trim()) && s.trim().length === 4).length > nonEmpty.length * 0.6) return 'type'
      // Operator: 3 chars like MSK
      if (nonEmpty.filter(s => /^[A-Z]{3}$/i.test(s.trim()) && s.trim().length === 3).length > nonEmpty.length * 0.6) return 'operator'
    }
  }
  // 3) Unknown → will be marked as extra
  return 'unknown'
}

function pdfIsHeader(line: string): boolean {
  const tokens = pdfTokenize(line)
  if (tokens.length < 2) return false
  let matchCount = 0
  for (const t of tokens) {
    for (const [pat] of COL_PATTERNS_PARTIAL) {
      if (pat.test(t.text)) { matchCount++; break }
    }
  }
  if (matchCount >= 2) return true
  if (matchCount >= 1) {
    const nonNumeric = tokens.filter(t => !/\d/.test(t.text) && t.text.length > 1)
    if (nonNumeric.length >= tokens.length * 0.5 && tokens.length >= 3) return true
  }
  return false
}

function pdfSmartParse(text: string, useHeader: boolean): {
  columns: PdfColumn[]
  dataRows: string[][]
  hasHeader: boolean
} {
  const lines = text.split('\n').filter(l => l.trim() !== '')
  if (lines.length === 0) return { columns: [], dataRows: [], hasHeader: false }

  const allTokenLines = lines.map(pdfTokenize)
  const autoHeader = pdfIsHeader(lines[0])
  const hasHeader = useHeader && autoHeader
  const dataStartIdx = hasHeader ? 1 : 0
  const dataTokenLines = allTokenLines.slice(dataStartIdx)
  const totalDataRows = dataTokenLines.length

  if (totalDataRows === 0 && hasHeader) {
    const htoks = allTokenLines[0]
    const cols: PdfColumn[] = htoks.map((tok, i) => ({
      name: tok.text,
      type: pdfDetectColType(tok.text, []),
      startPos: tok.start,
      boundaryEnd: i < htoks.length - 1 ? Math.floor((tok.start + tok.text.length + htoks[i + 1].start) / 2) : 9999,
      isExtra: false,
      presence: 0,
    }))
    return { columns: cols, dataRows: [], hasHeader }
  }
  if (totalDataRows === 0) return { columns: [], dataRows: [], hasHeader: false }

  let columns: PdfColumn[] = []

  if (hasHeader) {
    const htoks = allTokenLines[0]
    columns = htoks.map((tok, i) => ({
      name: tok.text,
      type: 'unknown' as string,
      startPos: tok.start,
      boundaryEnd: i < htoks.length - 1
        ? Math.floor((tok.start + tok.text.length + htoks[i + 1].start) / 2)
        : 9999,
      isExtra: false,
      presence: 0,
    }))
  } else {
    // No header: cluster positions from data rows
    const posCounts = new Map<number, number>()
    for (const row of dataTokenLines) {
      for (const tok of row) {
        const rounded = Math.round(tok.start / 2) * 2
        posCounts.set(rounded, (posCounts.get(rounded) || 0) + 1)
      }
    }
    const threshold = Math.max(totalDataRows * 0.25, 2)
    const positions = [...posCounts.entries()]
      .filter(([_, c]) => c >= threshold)
      .sort(([a], [b]) => a - b)
      .map(([p]) => p)

    if (positions.length === 0) {
      // Fallback: split by 2+ spaces
      const fallbackRows = lines.map(line => line.split(/ {2,}|\t/).map(c => c.trim()).filter(c => c !== ''))
      const maxC = Math.max(0, ...fallbackRows.map(r => r.length))
      const cols: PdfColumn[] = Array.from({ length: maxC }, (_, i) => ({
        name: `Col ${i + 1}`,
        type: 'unknown' as string,
        startPos: 0,
        boundaryEnd: 9999,
        isExtra: false,
        presence: 0,
      }))
      return { columns: cols, dataRows: fallbackRows, hasHeader: false }
    }

    columns = positions.map((pos, i) => ({
      name: `Col ${i + 1}`,
      type: 'unknown' as string,
      startPos: pos,
      boundaryEnd: i < positions.length - 1 ? Math.floor((pos + positions[i + 1]) / 2) : 9999,
      isExtra: false,
      presence: 0,
    }))
  }

  // First pass: assign tokens and collect unassigned
  const unassignedPerRow: { text: string; start: number }[][] = []
  const rawRows: string[][] = []

  for (const rowTokens of dataTokenLines) {
    const values: string[] = new Array(columns.length).fill('')
    const unassigned: { text: string; start: number }[] = []
    for (const tok of rowTokens) {
      let assigned = false
      for (let c = 0; c < columns.length; c++) {
        if (tok.start >= columns[c].startPos - 3 && tok.start < columns[c].boundaryEnd) {
          values[c] = values[c] ? values[c] + ' ' + tok.text : tok.text
          assigned = true
          break
        }
      }
      if (!assigned) unassigned.push({ text: tok.text, start: tok.start })
    }
    rawRows.push(values)
    unassignedPerRow.push(unassigned)
  }

  // Detect extra columns from unassigned tokens
  const allUnassigned: { text: string; start: number; rowIdx: number }[] = []
  for (let ri = 0; ri < unassignedPerRow.length; ri++) {
    for (const tok of unassignedPerRow[ri]) {
      allUnassigned.push({ ...tok, rowIdx: ri })
    }
  }

  if (allUnassigned.length > 0) {
    allUnassigned.sort((a, b) => a.start - b.start)

    // Cluster by position proximity (within 8 chars gap)
    const clusters: { avgPos: number; items: typeof allUnassigned }[] = []
    let curCluster: typeof allUnassigned = [allUnassigned[0]]

    for (let i = 1; i < allUnassigned.length; i++) {
      const last = curCluster[curCluster.length - 1]
      const gap = allUnassigned[i].start - (last.start + last.text.length)
      if (gap <= 8 && Math.abs(allUnassigned[i].start - last.start) <= 10) {
        curCluster.push(allUnassigned[i])
      } else {
        const avgPos = Math.round(curCluster.reduce((s, t) => s + t.start, 0) / curCluster.length)
        clusters.push({ avgPos, items: [...curCluster] })
        curCluster = [allUnassigned[i]]
      }
    }
    const avgPos = Math.round(curCluster.reduce((s, t) => s + t.start, 0) / curCluster.length)
    clusters.push({ avgPos, items: [...curCluster] })

    // Filter: only keep clusters with enough presence
    for (const cluster of clusters) {
      const rowSet = new Set(cluster.items.map(t => t.rowIdx))
      const presence = rowSet.size / totalDataRows
      const samples = cluster.items.slice(0, 10).map(t => t.text)
      const detectedType = pdfDetectColType('', samples)
      const colName = detectedType !== 'unknown'
        ? detectedType.toUpperCase()
        : `Extra ${columns.length + 1}`

      const extraCol: PdfColumn = {
        name: colName,
        type: detectedType,
        startPos: cluster.avgPos,
        boundaryEnd: 9999,
        isExtra: true,
        presence: Math.round(presence * 100),
      }

      // Update boundaryEnd of previous last column if needed
      if (columns.length > 0) {
        const lastCol = columns[columns.length - 1]
        if (lastCol.boundaryEnd === 9999 && cluster.avgPos > lastCol.startPos) {
          lastCol.boundaryEnd = Math.floor((lastCol.startPos + lastCol.name.length + cluster.avgPos) / 2)
        }
      }
      extraCol.boundaryEnd = 9999
      columns.push(extraCol)

      // Assign these tokens to the new column
      for (const item of cluster.items) {
        const row = rawRows[item.rowIdx]
        while (row.length < columns.length) row.push('')
        const colIdx = columns.length - 1
        row[colIdx] = row[colIdx] ? row[colIdx] + ' ' + item.text : item.text
      }
    }

    // Pad all rows to same length
    for (const row of rawRows) {
      while (row.length < columns.length) row.push('')
    }
  }

  // Detect column types from sample values
  for (let c = 0; c < columns.length; c++) {
    const samples = rawRows.slice(0, 30).map(r => r[c]).filter(v => v && v.trim() !== '')
    if (columns[c].type === 'unknown') {
      columns[c].type = pdfDetectColType(columns[c].name, samples)
    }
    const present = rawRows.filter(r => r[c] && r[c].trim() !== '').length
    columns[c].presence = Math.round((present / totalDataRows) * 100)

    // KEY RULE: Any column with unknown type → automatically EXTRA
    // Only known shipping/container types stay as main columns
    if (!KNOWN_COL_TYPES.includes(columns[c].type) && !columns[c].isExtra) {
      columns[c].isExtra = true
    }
  }

  // ── POST-PROCESSING: Validate individual tokens within each cell ──
  // Any token (word separated by spaces) that doesn't match ANY known value pattern
  // (container, position, weight, port, type, operator) → moved to OTROS column at the end
  const validatedOutTokens: { text: string; rowIdx: number }[] = []

  for (let ri = 0; ri < rawRows.length; ri++) {
    const row = rawRows[ri]
    for (let ci = 0; ci < columns.length; ci++) {
      // Skip already-extra columns (they already contain orphan data)
      if (columns[ci].isExtra) continue

      const cellValue = row[ci] || ''
      if (!cellValue.trim()) continue

      // Split cell into individual tokens (words separated by spaces)
      const tokens = cellValue.split(/\s+/)
      const validTokens: string[] = []

      for (const token of tokens) {
        if (isKnownTokenPattern(token)) {
          validTokens.push(token)
        } else {
          // Token doesn't match any known pattern → extract it
          validatedOutTokens.push({ text: token, rowIdx: ri })
        }
      }

      row[ci] = validTokens.join(' ')
    }
  }

  // Create/ensure "OTROS" extra column for validated-out tokens
  if (validatedOutTokens.length > 0) {
    // Find existing OTROS column or create one
    let otrosIdx = columns.findIndex(c => c.isExtra && c.name === 'OTROS')
    if (otrosIdx === -1) {
      otrosIdx = columns.length
      columns.push({
        name: 'OTROS',
        type: 'extra',
        startPos: 9999,
        boundaryEnd: 9999,
        isExtra: true,
        presence: 0,
      })
      for (const row of rawRows) row.push('')
    }

    // Distribute validated-out tokens into OTROS column
    for (const orphan of validatedOutTokens) {
      const row = rawRows[orphan.rowIdx]
      while (row.length < columns.length) row.push('')
      row[otrosIdx] = row[otrosIdx]
        ? row[otrosIdx] + ' ' + orphan.text
        : orphan.text
    }

    // Update presence for OTROS column
    const otrosPresent = rawRows.filter(r => r[otrosIdx] && r[otrosIdx].trim()).length
    columns[otrosIdx].presence = Math.round((otrosPresent / totalDataRows) * 100)
  }

  return { columns, dataRows: rawRows, hasHeader }
}

const COL_TYPE_COLORS: Record<string, { text: string; bg: string; border: string }> = {
  container: { text: 'text-[#60A5FA]', bg: 'bg-[#60A5FA]/10', border: 'border-[#60A5FA]/30' },
  position: { text: 'text-[#A78BFA]', bg: 'bg-[#A78BFA]/10', border: 'border-[#A78BFA]/30' },
  weight: { text: 'text-[#F97316]', bg: 'bg-[#F97316]/10', border: 'border-[#F97316]/30' },
  pod: { text: 'text-[#34D399]', bg: 'bg-[#34D399]/10', border: 'border-[#34D399]/30' },
  pol: { text: 'text-[#2DD4BF]', bg: 'bg-[#2DD4BF]/10', border: 'border-[#2DD4BF]/30' },
  type: { text: 'text-[#FBBF24]', bg: 'bg-[#FBBF24]/10', border: 'border-[#FBBF24]/30' },
  operator: { text: 'text-[#8B5CF6]', bg: 'bg-[#8B5CF6]/10', border: 'border-[#8B5CF6]/30' },
  vessel: { text: 'text-[#E879F9]', bg: 'bg-[#E879F9]/10', border: 'border-[#E879F9]/30' },
  voyage: { text: 'text-[#C084FC]', bg: 'bg-[#C084FC]/10', border: 'border-[#C084FC]/30' },
  booking: { text: 'text-[#FB923C]', bg: 'bg-[#FB923C]/10', border: 'border-[#FB923C]/30' },
  seal: { text: 'text-[#4ADE80]', bg: 'bg-[#4ADE80]/10', border: 'border-[#4ADE80]/30' },
  dg: { text: 'text-[#FF4444]', bg: 'bg-[#FF4444]/10', border: 'border-[#FF4444]/30' },
  rf: { text: 'text-[#00E5FF]', bg: 'bg-[#00E5FF]/10', border: 'border-[#00E5FF]/30' },
  hc: { text: 'text-[#818CF8]', bg: 'bg-[#818CF8]/10', border: 'border-[#818CF8]/30' },
  extra: { text: 'text-[#FFB020]', bg: 'bg-[#FFB020]/10', border: 'border-[#FFB020]/30' },
  unknown: { text: 'text-[#FFB020]', bg: 'bg-[#FFB020]/10', border: 'border-[#FFB020]/30' },
}

function getColTypeStyle(type: string) {
  return COL_TYPE_COLORS[type] || COL_TYPE_COLORS.unknown
}

function PdfColumnSeparator() {
  const [input, setInput] = useState('')
  const [useHeader, setUseHeader] = useState(true)
  const [extraCols, setExtraCols] = useState<Set<number>>(new Set())
  const [outputSep, setOutputSep] = useState<'tab' | 'comma' | 'pipe'>('tab')
  const [expandedCol, setExpandedCol] = useState<number | null>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const prevLength = useRef(0)
  const { toast } = useToast()

  const parsed = useMemo(() => pdfSmartParse(input, useHeader), [input, useHeader])
  const { columns, dataRows, hasHeader } = parsed
  const hasData = input.trim() !== '' && dataRows.length > 0

  // Auto-set extras on paste
  useEffect(() => {
    if (input.length > prevLength.current + 10 && dataRows.length > 0) {
      const autoExtras = new Set<number>()
      columns.forEach((col, i) => { if (col.isExtra) autoExtras.add(i) })
      setExtraCols(autoExtras)
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    prevLength.current = input.length
  }, [input, dataRows.length, columns])

  // Reorganized: main cols first, extra cols at end
  const reorganized = useMemo(() => {
    if (dataRows.length === 0) return []
    const mainIdxs: number[] = []
    const extraIdxs: number[] = []
    for (let c = 0; c < columns.length; c++) {
      if (extraCols.has(c)) extraIdxs.push(c)
      else mainIdxs.push(c)
    }
    const order = [...mainIdxs, ...extraIdxs]
    return dataRows.map(row => order.map(i => row[i] || ''))
  }, [dataRows, columns, extraCols])

  const reorganizedHeaders = useMemo(() => {
    const mainIdxs: number[] = []
    const extraIdxs: number[] = []
    for (let c = 0; c < columns.length; c++) {
      if (extraCols.has(c)) extraIdxs.push(c)
      else mainIdxs.push(c)
    }
    const order = [...mainIdxs, ...extraIdxs]
    return order.map(i => columns[i])
  }, [columns, extraCols])

  const outputText = useMemo(() => {
    if (reorganized.length === 0) return ''
    const sepChar = outputSep === 'tab' ? '\t' : outputSep === 'comma' ? ',' : ' | '
    const headerLine = reorganizedHeaders.map(c => c.name).join(sepChar)
    const dataLines = reorganized.map(row => row.join(sepChar))
    return [headerLine, ...dataLines].join('\n')
  }, [reorganized, reorganizedHeaders, outputSep])

  const toggleExtra = useCallback((col: number) => {
    setExtraCols(prev => {
      const next = new Set(prev)
      if (next.has(col)) next.delete(col)
      else next.add(col)
      return next
    })
  }, [])

  const handleCopyOutput = useCallback(async () => {
    if (!outputText) return
    try {
      await navigator.clipboard.writeText(outputText)
      toast({ description: 'Resultado copiado al portapapeles', duration: 2000 })
    } catch { toast({ description: 'Error al copiar', variant: 'destructive', duration: 2000 }) }
  }, [outputText, toast])

  const autoDetectExtras = useCallback(() => {
    const autoExtras = new Set<number>()
    columns.forEach((col, i) => {
      // Any unknown type or already marked as extra → extra
      if (!KNOWN_COL_TYPES.includes(col.type) || col.isExtra) autoExtras.add(i)
    })
    setExtraCols(autoExtras)
  }, [columns])

  const clearExtras = useCallback(() => setExtraCols(new Set()), [])

  const mainColCount = columns.length - extraCols.size
  const extraColCount = extraCols.size

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-full bg-[#60A5FA]/10 flex items-center justify-center">
          <Columns3 className="h-5 w-5 text-[#60A5FA]" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-[#E0E8F5]">Separador de Columnas PDF</h2>
          <p className="text-sm text-[#7A8EB0]">
            Pega texto de un PDF y separa automaticamente por columnas segun la posicion y el contexto.
          </p>
        </div>
      </div>

      {/* Results ABOVE input */}
      {hasData && (
        <div ref={resultsRef} className="space-y-4 animate-fade-in-up">
          {/* Header toggle + output format */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => setUseHeader(!useHeader)}
              className="flex items-center gap-2 text-sm text-[#7A8EB0] hover:text-[#60A5FA] transition-colors"
            >
              {useHeader ? (
                <ToggleRight className="h-5 w-5 text-[#60A5FA]" />
              ) : (
                <ToggleLeft className="h-5 w-5 text-[#4A5E80]" />
              )}
              <span className={useHeader ? 'text-[#60A5FA] font-semibold' : ''}>
                Primera fila es cabecera
              </span>
              {hasHeader && useHeader && (
                <Badge variant="secondary" className="bg-[#60A5FA]/10 text-[#60A5FA] border-[#60A5FA]/20 text-[10px] ml-1">
                  Detectada
                </Badge>
              )}
            </button>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-[#7A8EB0]">Salida:</span>
              <div className="flex bg-[#0F1A36] border border-[#1C2E52] rounded-md overflow-hidden">
                {([['tab', 'TAB'], ['comma', 'CSV'], ['pipe', 'TXT']] as const).map(([val, label]) => (
                  <button key={val} onClick={() => setOutputSep(val)} className={`px-3 py-1.5 text-xs font-semibold transition-all ${outputSep === val ? 'bg-[#162040] text-[#60A5FA]' : 'text-[#4A5E80] hover:text-[#7A8EB0]'}`}>{label}</button>
                ))}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-3">
            <div className="bg-[#0A1128] border border-[#1C2E52] rounded-lg p-3 text-center">
              <div className="text-2xl font-bold font-mono text-[#60A5FA]">{dataRows.length}</div>
              <div className="text-xs text-[#4A5E80] mt-1">Filas</div>
            </div>
            <div className="bg-[#0A1128] border border-[#1C2E52] rounded-lg p-3 text-center">
              <div className="text-2xl font-bold font-mono text-[#00E5FF]">{mainColCount}</div>
              <div className="text-xs text-[#4A5E80] mt-1">Col. principales</div>
            </div>
            <div className="bg-[#0A1128] border border-[#FFB020]/20 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold font-mono text-[#FFB020]">{extraColCount}</div>
              <div className="text-xs text-[#4A5E80] mt-1">Col. extra</div>
            </div>
            <div className="bg-[#0A1128] border border-[#1C2E52] rounded-lg p-3 text-center">
              <div className={`text-2xl font-bold font-mono ${hasHeader ? 'text-[#34D399]' : 'text-[#4A5E80]'}`}>
                {hasHeader ? 'SI' : 'NO'}
              </div>
              <div className="text-xs text-[#4A5E80] mt-1">Cabecera</div>
            </div>
          </div>

          {/* Column configuration tags */}
          {columns.length > 0 && (
            <Card className="bg-[#0A1128] border-[#1C2E52] shadow-none">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold text-[#7A8EB0] flex items-center gap-2">
                    <Tag className="h-4 w-4" />
                    Columnas detectadas
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={autoDetectExtras} className="text-[#4A5E80] hover:text-[#60A5FA] hover:bg-transparent text-xs h-6">
                      Auto detectar
                    </Button>
                    <Button variant="ghost" size="sm" onClick={clearExtras} className="text-[#4A5E80] hover:text-[#FF4444] hover:bg-transparent text-xs h-6">
                      Ninguna extra
                    </Button>
                  </div>
                </div>
                <CardDescription className="text-xs text-[#4A5E80]">
                  Haz clic en una columna para marcarla como <span className="text-[#FFB020] font-semibold">extra</span> (se movera al final). El tipo se detecta automaticamente por el contenido.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {columns.map((col, i) => {
                    const style = getColTypeStyle(col.type)
                    const isExtra = extraCols.has(i)
                    const isExpanded = expandedCol === i
                    return (
                      <div key={i} className="flex flex-col">
                        <button
                          onClick={() => { toggleExtra(i); setExpandedCol(isExpanded ? null : i) }}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold transition-all ${
                            isExtra
                              ? 'bg-[#FFB020]/10 border-[#FFB020]/40 text-[#FFB020] hover:bg-[#FFB020]/20'
                              : `${style.bg} ${style.border} ${style.text} hover:opacity-80`
                          }`}
                          title={isExtra ? 'Clic para marcar como principal' : 'Clic para marcar como extra'}
                        >
                          <span>{col.name}</span>
                          <span className={`text-[9px] font-normal ${isExtra ? 'text-[#FFB020]/70' : 'opacity-60'}`}>
                            {col.presence}%
                          </span>
                          {isExtra && <span className="text-[9px] font-bold ml-0.5">EXTRA</span>}
                        </button>
                        {isExpanded && (
                          <div className="mt-1 bg-[#0F1A36] border border-[#1C2E52] rounded-md p-2 max-w-48 animate-fade-in-up">
                            <div className="text-[10px] text-[#4A5E80] mb-1">
                              Tipo: <span className={style.text}>{col.type}</span>
                            </div>
                            <div className="text-[10px] text-[#4A5E80] mb-1">
                              Presencia: {col.presence}% ({dataRows.filter(r => r[i] && r[i].trim()).length}/{dataRows.length} filas)
                            </div>
                            <div className="text-[10px] text-[#7A8EB0] font-mono leading-relaxed max-h-20 overflow-y-auto">
                              {dataRows.filter(r => r[i] && r[i].trim()).slice(0, 8).map((r, ri) => (
                                <div key={ri}>{r[i]}</div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Data preview table */}
          {columns.length > 0 && dataRows.length > 0 && (
            <Card className="bg-[#0A1128] border-[#1C2E52] shadow-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-[#7A8EB0] flex items-center gap-2">
                  <Table2 className="h-4 w-4" />
                  Vista previa
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto max-h-72">
                  <table className="w-full border-collapse text-xs font-mono">
                    <thead>
                      <tr>
                        <th className="bg-[#0F1A36] border border-[#1C2E52] p-1.5 text-[#4A5E80] text-center w-8">#</th>
                        {columns.map((col, c) => {
                          const style = getColTypeStyle(col.type)
                          const isExtra = extraCols.has(c)
                          return (
                            <th
                              key={c}
                              className={`border p-1.5 text-center cursor-pointer transition-all select-none ${
                                isExtra
                                  ? 'bg-[#FFB020]/15 border-[#FFB020]/40 text-[#FFB020]'
                                  : `${style.bg} ${style.border} ${style.text}`
                              }`}
                              onClick={() => toggleExtra(c)}
                            >
                              <div className="flex flex-col items-center gap-0.5">
                                <span className="font-bold text-[10px]">{col.name}</span>
                                <span className="text-[9px] font-normal opacity-60">{col.type}</span>
                                {isExtra && <span className="text-[9px] font-bold">EXTRA</span>}
                              </div>
                            </th>
                          )
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {dataRows.slice(0, 50).map((row, ri) => (
                        <tr key={ri} className="hover:bg-[#0F1A36]/50">
                          <td className="bg-[#0F1A36] border border-[#1C2E52] p-1 text-[#4A5E80] text-center">{ri + 1}</td>
                          {columns.map((_, c) => (
                            <td key={c} className={`border p-1.5 max-w-[200px] truncate ${
                              extraCols.has(c)
                                ? 'bg-[#FFB020]/5 border-[#FFB020]/20 text-[#FFB020]/80'
                                : row[c] && row[c].trim()
                                  ? 'border-[#1C2E52] text-[#E0E8F5]'
                                  : 'border-[#1C2E52] text-[#2A3050]'
                            }`}>
                              {row[c] || ''}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {dataRows.length > 50 && (
                    <div className="text-center text-xs text-[#4A5E80] py-2">
                      Mostrando 50 de {dataRows.length} filas
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Output */}
          {columns.length > 0 && dataRows.length > 0 && (
            <Card className="bg-[#0A1128] border-[#1C2E52] shadow-none">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold text-[#7A8EB0] flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Resultado reorganizado
                  </CardTitle>
                  <Button variant="outline" size="sm" onClick={handleCopyOutput} disabled={!outputText} className="border-[#1C2E52] hover:border-[#60A5FA] hover:text-[#60A5FA] text-[#7A8EB0] bg-[#162040] transition-all duration-200 text-xs h-7">
                    <Copy className="h-3 w-3 mr-1" /> Copiar
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-[#0F1A36] border border-[#1C2E52] rounded-md p-4 font-mono text-sm text-[#60A5FA] whitespace-pre select-all max-h-64 overflow-auto leading-relaxed">
                  {outputText}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {input.trim() !== '' && dataRows.length === 0 && columns.length === 0 && (
        <div className="flex items-center gap-2 text-[#4A5E80] text-sm py-4 justify-center bg-[#0A1128] border border-[#1C2E52] rounded-lg animate-fade-in-up">
          <AlertCircle className="h-4 w-4" />No se detectaron datos en el texto
        </div>
      )}

      {/* Input */}
      <Card className="bg-[#0A1128] border-[#1C2E52] shadow-none">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-[#7A8EB0] flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Texto del PDF
            </CardTitle>
            {input && (
              <Button variant="ghost" size="sm" onClick={() => { setInput(''); setExtraCols(new Set()) }} className="text-[#4A5E80] hover:text-[#FF4444] hover:bg-transparent h-7 text-xs">
                <Eraser className="h-3 w-3 mr-1" />Limpiar
              </Button>
            )}
          </div>
          <CardDescription className="text-xs text-[#4A5E80]">
            Copia y pega aqui el texto de un PDF. La primera fila se usara como cabecera para detectar las columnas por posicion. Solo los tipos conocidos (contenedor, posicion, peso, puerto, tipo, operador) se mantienen como principales; el resto va al final automaticamente.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={"Pega aqui el texto copiado del PDF...\n\nEjemplo con cabecera:\nCONTAINER  POSITION  POD    POL    TYPE  WEIGHT\nMSKU1234   42-03-02  ESGVA  ESVLC  40HC  25.500\nTRLU7654   15-06-04  ESBCN  ESVLC  20DV  18.200  RF\nCSLO9876   42-03-02  ESGVA  ESVLC  40DV  22.100  IMCO 4.2"}
            className="min-h-[180px] bg-[#0F1A36] border-[#1C2E52] text-[#E0E8F5] placeholder:text-[#4A5E80] font-mono text-sm focus:border-[#60A5FA] focus:ring-[#60A5FA]/20 resize-y"
          />
        </CardContent>
      </Card>

      {/* Info hint */}
      <div className="flex items-start gap-2 text-xs text-[#4A5E80] bg-[#0F1A36] border border-[#1C2E52] rounded-md p-3">
        <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-[#7A8EB0]">Como funciona:</span> El separador detecta columnas basandose en la <span className="text-[#60A5FA]">posicion</span> de cada palabra (como un PDF). La primera fila se usa como cabecera. Solo las columnas con tipos conocidos (contenedor, posicion, peso, puerto, tipo, operador, etc.) se mantienen como principales. <span className="text-[#FFB020] font-semibold">Todo lo demas se mueve automaticamente al final</span> como columna extra. Patrones: Posicion = 5-6 digitos, Peso = 0-40 con 1-2 decimales, Puerto = 5 caracteres (UN/LOCODE), Tipo = 4 caracteres, Operador = 3 caracteres.
        </div>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════════
   MAIN PAGE
   ════════════════════════════════════════════════ */
export default function Home() {
  const [activeTab, setActiveTab] = useState('extractor')

  return (
    <div className="min-h-screen flex flex-col bg-[#060B18]">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="bg-blur-orb-1" style={{ top: '-10%', left: '-8%' }} />
        <div className="bg-blur-orb-2" style={{ bottom: '-5%', right: '-5%' }} />
      </div>

      <header className="relative z-10 bg-[#0A1128] border-b border-[#1C2E52] px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="logo-gradient text-lg font-black tracking-tight">MSaYYeS</span>
            <Separator orientation="vertical" className="h-6 bg-[#1C2E52]" />
            <h1 className="text-lg font-extrabold tracking-tight">
              <span className="title-red">B</span>asic <span className="title-red">T</span>ools
            </h1>
          </div>
          <div className="text-xs text-[#4A5E80] hidden sm:block">Herramientas de contenedor</div>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-4xl mx-auto w-full px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-[#0A1128] border border-[#1C2E52] w-full grid grid-cols-3 mb-6 h-11">
            <TabsTrigger value="extractor" className="data-[state=active]:bg-[#162040] data-[state=active]:text-[#60A5FA] data-[state=active]:border-[#60A5FA]/30 text-[#7A8EB0] border border-transparent rounded-md transition-all duration-200 text-sm font-semibold gap-1.5">
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Extractor</span>
              <span className="sm:hidden">Extraer</span>
            </TabsTrigger>
            <TabsTrigger value="comparator" className="data-[state=active]:bg-[#162040] data-[state=active]:text-[#60A5FA] data-[state=active]:border-[#60A5FA]/30 text-[#7A8EB0] border border-transparent rounded-md transition-all duration-200 text-sm font-semibold gap-1.5">
              <ArrowLeftRight className="h-4 w-4" />
              <span className="hidden sm:inline">Comparador</span>
              <span className="sm:hidden">Comparar</span>
            </TabsTrigger>
            <TabsTrigger value="pdfcolumns" className="data-[state=active]:bg-[#162040] data-[state=active]:text-[#60A5FA] data-[state=active]:border-[#60A5FA]/30 text-[#7A8EB0] border border-transparent rounded-md transition-all duration-200 text-sm font-semibold gap-1.5">
              <Columns3 className="h-4 w-4" />
              <span className="hidden sm:inline">Columnas PDF</span>
              <span className="sm:hidden">Columnas</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="extractor" className="mt-0"><ContainerExtractor /></TabsContent>
          <TabsContent value="comparator" className="mt-0"><ContainerComparator /></TabsContent>
          <TabsContent value="pdfcolumns" className="mt-0"><PdfColumnSeparator /></TabsContent>
        </Tabs>
      </main>

      <footer className="relative z-10 text-center py-4 text-xs text-[#4A5E80] border-t border-[#1C2E52]">
        &copy; 2026 MSaYYeS Basic Tools &mdash; Todos los derechos reservados
      </footer>
    </div>
  )
}
