'use client'

import { useState, useCallback, useMemo, useRef, useEffect } from 'react'
/* Basic Tools - MSaYYeS */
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
  Table2,
  Tag,
  Menu,
  X,
  ScanLine,
  Upload,
  MessageCircle,
  Palette,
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
    <div className="flex bg-[#F5F7FA] border border-[#D8DFE8] rounded-md overflow-hidden">
      <button onClick={() => onChange('comma')} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all ${mode === 'comma' ? 'bg-white text-[#3E7BDE] border-r border-[#D8DFE8]' : 'text-[#6B7A8D] hover:text-[#1A2332]'}`}>
        <Type className="h-3.5 w-3.5" /> Comas
      </button>
      <button onClick={() => onChange('list')} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all ${mode === 'list' ? 'bg-white text-[#3E7BDE]' : 'text-[#6B7A8D] hover:text-[#1A2332]'}`}>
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
    <Button variant="outline" size="sm" onClick={handleCopy} disabled={!containers.length} className="border-[#D8DFE8] hover:border-[#3E7BDE] hover:text-[#3E7BDE] text-[#6B7A8D] bg-white transition-all duration-200 text-xs h-7">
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
    <div className={`bg-white border ${borderColor} rounded-lg transition-all duration-200 ${containers.length > 0 ? '' : 'opacity-50'}`}>
      <button onClick={handleClick} className={`w-full p-3 text-center cursor-pointer transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] group relative ${containers.length > 0 ? '' : 'cursor-default'}`} disabled={containers.length === 0}>
        <div className={`text-2xl font-bold font-mono ${color} transition-all`}>{copied ? <Check className="h-5 w-5 mx-auto" /> : containers.length}</div>
        <div className="text-xs text-[#6B7A8D] mt-1 flex items-center justify-center gap-1">{label}{containers.length > 0 && (expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />)}</div>
        {containers.length > 0 && !expanded && <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"><Copy className="h-3 w-3 text-[#6B7A8D]" /></div>}
      </button>
      {expanded && containers.length > 0 && (
        <div className="px-3 pb-3 animate-fade-in-up">
          <div className={`bg-[#F5F7FA] border ${borderColor} rounded-md p-3 font-mono text-xs ${color} break-all leading-relaxed select-all max-h-40 overflow-y-auto ${formatMode === 'list' ? 'whitespace-pre' : ''}`}>{displayText}</div>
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
    <Card className={`bg-white border-[#D8DFE8] shadow-none`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">{icon}<span className={color}>{title}</span><Badge variant="secondary" className={`${bgColor} ${color} ${borderColor} text-xs`}>{containers.length}</Badge></CardTitle>
          <CopyButton containers={containers} formatMode={formatMode} label={title} />
        </div>
      </CardHeader>
      <CardContent>
        {containers.length > 0 ? (
          <div className={`bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-4 font-mono text-sm ${color} break-all leading-relaxed select-all ${formatMode === 'list' ? 'whitespace-pre' : ''}`}>{displayText}</div>
        ) : (
          <div className="flex items-center gap-2 text-[#6B7A8D] text-sm py-3 justify-center"><EmptyIcon className="h-4 w-4" />{emptyMessage}</div>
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
        <div className="w-10 h-10 rounded-full bg-[#EBF2FC] flex items-center justify-center"><Search className="h-5 w-5 text-[#3E7BDE]" /></div>
        <div>
          <h2 className="text-lg font-bold text-[#1A2332]">Extractor de Contenedores</h2>
          <p className="text-sm text-[#6B7A8D]">Pega un texto y extrae automaticamente los numeros de contenedor (4 letras + 7 digitos)</p>
        </div>
      </div>
      {input && containers.length > 0 && (
        <div ref={resultsRef} className="animate-fade-in-up">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2"><Container className="h-4 w-4 text-[#6B7A8D]" /><span className="text-sm font-semibold text-[#6B7A8D]">Resultado</span><Badge variant="secondary" className="bg-[#3E7BDE]/10 text-[#3E7BDE] border-[#3E7BDE]/20 text-xs ml-1">{containers.length} contenedor{containers.length !== 1 ? 'es' : ''}</Badge></div>
            <div className="flex items-center gap-2"><FormatToggle mode={formatMode} onChange={setFormatMode} /><CopyButton containers={containers} formatMode={formatMode} label="Contenedores" /></div>
          </div>
          <Card className="bg-white border-[#D8DFE8] shadow-none"><CardContent className="pt-4"><div className={`bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-4 font-mono text-sm text-[#3E7BDE] break-all leading-relaxed select-all ${formatMode === 'list' ? 'whitespace-pre' : ''}`}>{formatContainers(containers, formatMode)}</div></CardContent></Card>
        </div>
      )}
      {input && containers.length === 0 && (
        <div className="flex items-center gap-2 text-[#6B7A8D] text-sm py-4 justify-center bg-white border border-[#D8DFE8] rounded-lg animate-fade-in-up"><AlertCircle className="h-4 w-4" />No se encontraron numeros de contenedor en el texto</div>
      )}
      <Card className="bg-white border-[#D8DFE8] shadow-none">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><FileText className="h-4 w-4" />Texto de entrada</CardTitle>
            {input && <Button variant="ghost" size="sm" onClick={() => setInput('')} className="text-[#6B7A8D] hover:text-[#9C2007] hover:bg-transparent h-7 text-xs"><Eraser className="h-3 w-3 mr-1" />Limpiar</Button>}
          </div>
          <CardDescription className="text-xs text-[#6B7A8D]">Pega aqui cualquier texto que contenga numeros de contenedor. Se detectaran automaticamente los patrones de 4 letras seguidas de 7 digitos (ej: MSKU1234567).</CardDescription>
        </CardHeader>
        <CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Pega aqui tu texto con numeros de contenedor...&#10;&#10;Ejemplo: Los contenedores MSKU1234567, TRLU7654321 y CSLO9876543 estan listos para embarque." className="min-h-[180px] bg-[#F5F7FA] border-[#D8DFE8] text-[#1A2332] placeholder:text-[#6B7A8D] font-mono text-sm focus:border-[#3E7BDE] focus:ring-[#3E7BDE]/20 resize-y" /></CardContent>
      </Card>
      <div className="flex items-start gap-2 text-xs text-[#6B7A8D] bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-3"><Info className="h-4 w-4 flex-shrink-0 mt-0.5" /><div><span className="font-semibold text-[#1A2332]">Formato ISO 6346:</span> Los numeros de contenedor siguen el patron de 4 letras (codigo del propietario + categoria) seguidas de 7 digitos (6 de serie + 1 digito de control). Ejemplo: <span className="font-mono text-[#3E7BDE]">MSKU1234567</span></div></div>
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
        <div className="w-10 h-10 rounded-full bg-[#EBF2FC] flex items-center justify-center"><ArrowLeftRight className="h-5 w-5 text-[#3E7BDE]" /></div>
        <div><h2 className="text-lg font-bold text-[#1A2332]">Comparador de Contenedores</h2><p className="text-sm text-[#6B7A8D]">Compara dos listas y detecta coincidencias y diferencias</p></div>
      </div>
      {hasComparison && (
        <div ref={resultsRef} className="space-y-4 animate-fade-in-up">
          <div className="flex items-center justify-between"><span className="text-sm font-semibold text-[#6B7A8D]">Formato de copia</span><FormatToggle mode={formatMode} onChange={setFormatMode} /></div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <CopyableStatBox containers={containersA} label="Lista A" color="text-[#3E7BDE]" borderColor="border-[#D8DFE8]" formatMode={formatMode} />
            <CopyableStatBox containers={containersB} label="Lista B" color="text-[#5B9AE8]" borderColor="border-[#D8DFE8]" formatMode={formatMode} />
            <CopyableStatBox containers={matches} label="Coincidencias" color="text-[#059669]" borderColor="border-[#059669]/20" formatMode={formatMode} />
            <CopyableStatBox containers={[...onlyInA, ...onlyInB]} label="Diferencias" color="text-[#9C2007]" borderColor="border-[#9C2007]/20" formatMode={formatMode} />
          </div>
          <ResultBox containers={matches} title="Coincidencias" icon={<CheckCircle2 className="h-4 w-4 text-[#059669]" />} color="text-[#059669]" borderColor="border-[#059669]/20" bgColor="bg-[#059669]/10" emptyMessage="No hay coincidencias entre las dos listas" emptyIcon={XCircle} formatMode={formatMode} />
          <ResultBox containers={onlyInA} title="Solo en Lista A" icon={<ArrowRight className="h-4 w-4 text-[#3E7BDE]" />} color="text-[#3E7BDE]" borderColor="border-[#3E7BDE]/20" bgColor="bg-[#3E7BDE]/10" emptyMessage="Todos los contenedores de A estan en B" emptyIcon={CheckCircle2} formatMode={formatMode} />
          <ResultBox containers={onlyInB} title="Solo en Lista B" icon={<ArrowRight className="h-4 w-4 text-[#5B9AE8] rotate-180" />} color="text-[#5B9AE8]" borderColor="border-[#5B9AE8]/20" bgColor="bg-[#5B9AE8]/10" emptyMessage="Todos los contenedores de B estan en A" emptyIcon={CheckCircle2} formatMode={formatMode} />
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-white border-[#D8DFE8] shadow-none">
          <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><span className="w-5 h-5 rounded bg-[#3E7BDE]/10 text-[#3E7BDE] text-xs font-bold flex items-center justify-center">A</span>Lista A</CardTitle></CardHeader>
          <CardContent><Textarea value={listA} onChange={(e) => setListA(e.target.value)} placeholder="Pega la primera lista de contenedores..." className="min-h-[160px] bg-[#F5F7FA] border-[#D8DFE8] text-[#1A2332] placeholder:text-[#6B7A8D] font-mono text-sm focus:border-[#3E7BDE] focus:ring-[#3E7BDE]/20 resize-y" /></CardContent>
        </Card>
        <Card className="bg-white border-[#D8DFE8] shadow-none">
          <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><span className="w-5 h-5 rounded bg-[#5B9AE8]/10 text-[#5B9AE8] text-xs font-bold flex items-center justify-center">B</span>Lista B</CardTitle></CardHeader>
          <CardContent><Textarea value={listB} onChange={(e) => setListB(e.target.value)} placeholder="Pega la segunda lista de contenedores..." className="min-h-[160px] bg-[#F5F7FA] border-[#D8DFE8] text-[#1A2332] placeholder:text-[#6B7A8D] font-mono text-sm focus:border-[#3E7BDE] focus:ring-[#3E7BDE]/20 resize-y" /></CardContent>
        </Card>
      </div>
      {hasComparison && <div className="flex justify-end"><Button variant="ghost" size="sm" onClick={() => { setListA(''); setListB('') }} className="text-[#6B7A8D] hover:text-[#9C2007] hover:bg-transparent text-xs"><Eraser className="h-3 w-3 mr-1" />Limpiar ambas listas</Button></div>}
      <div className="flex items-start gap-2 text-xs text-[#6B7A8D] bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-3"><Info className="h-4 w-4 flex-shrink-0 mt-0.5" /><div>Haz clic en los cuadros de totales para copiar y ver el listado ordenado. Selecciona el formato de copia arriba.</div></div>
    </div>
  )
}

/* ════════════════════════════════════════════════
   PDF COLUMN SEPARATOR (Content-Based Extraction)
   ════════════════════════════════════════════════ */

// Token pattern matchers: classify each word by format
const TOKEN_MATCHERS: { type: string; label: string; test: (v: string) => string | null }[] = [
  {
    type: 'container', label: 'CONTAINER',
    test: (v) => /^[A-Z]{4}\d{7}$/i.test(v) ? v.toUpperCase() : null
  },
  {
    type: 'position', label: 'POSITION',
    test: (v) => {
      if (/^\d{5}$/.test(v)) return '0' + v  // pad 5→6
      if (/^\d{6}$/.test(v)) return v
      return null
    }
  },
  {
    type: 'position2', label: 'POS.2',
    test: (v) => {
      if (/^\d{5}$/.test(v)) return '0' + v
      if (/^\d{6}$/.test(v)) return v
      return null
    }
  },
  {
    type: 'weight', label: 'WEIGHT',
    test: (v) => {
      if (/^\d{1,2}([.,]\d{1,2})?$/.test(v) && parseFloat(v.replace(',', '.')) <= 99) return v
      return null
    }
  },
  {
    type: 'pod', label: 'POD',
    test: (v) => (/^[A-Z]{2}[A-Z0-9]{3}$/i.test(v) && v.length === 5) ? v.toUpperCase() : null
  },
  {
    type: 'pol', label: 'POL',
    test: (v) => (/^[A-Z]{2}[A-Z0-9]{3}$/i.test(v) && v.length === 5) ? v.toUpperCase() : null
  },
  {
    type: 'sztp', label: 'SZTP',
    test: (v) => (/^[24]\d[A-Z0-9]{2}$/i.test(v) && v.length === 4) ? v.toUpperCase() : null
  },
]

const HEADER_PATTERNS: [RegExp, string][] = [
  [/CONTAINER|CNTR|CTN|EQUIPMENT/i, 'container'],
  [/POSITION|POS[^O]|BAY|ROW|SLOT|FROM/i, 'position'],
  [/TO/i, 'position2'],
  [/POD|DEST|DISCHARGE|FPOD|FDEST/i, 'pod'],
  [/POL|LOADING|ORIGIN/i, 'pol'],
  [/TYPE|SIZE|SZTP|TIPO/i, 'sztp'],
  [/WEIGHT|WGT|WT|KGS|PESO/i, 'weight'],

]

interface ParsedColumn {
  name: string
  type: string
  isExtra: boolean
  presence: number
}

interface ParseResult {
  columns: ParsedColumn[]
  dataRows: string[][]
  hasHeader: boolean
  headerLine: string
}

function isHeaderLine(line: string): boolean {
  const tokens = line.split(/\s+/).filter(t => t.trim())
  if (tokens.length < 2) return false
  let matchCount = 0
  for (const t of tokens) {
    for (const [pat] of HEADER_PATTERNS) {
      if (pat.test(t)) { matchCount++; break }
    }
  }
  return matchCount >= 2
}

function pdfSmartParse(text: string): ParseResult {
  const lines = text.split('\n').filter(l => l.trim() !== '')
  if (lines.length === 0) return { columns: [], dataRows: [], hasHeader: false, headerLine: '' }

  const hasHeader = isHeaderLine(lines[0])
  const headerLine = hasHeader ? lines[0] : ''
  const dataLines = hasHeader ? lines.slice(1) : lines

  if (dataLines.length === 0) {
    if (hasHeader) {
      const htoks = headerLine.split(/\s+/).filter(t => t.trim())
      const cols: ParsedColumn[] = htoks.map(t => {
        let type = 'unknown'
        for (const [pat, tp] of HEADER_PATTERNS) {
          if (pat.test(t)) { type = tp; break }
        }
        return { name: t.toUpperCase(), type, isExtra: !['container', 'position', 'weight', 'pod', 'pol', 'sztp'].includes(type), presence: 0 }
      })
      return { columns: cols, dataRows: [], hasHeader, headerLine }
    }
    return { columns: [], dataRows: [], hasHeader: false, headerLine: '' }
  }

  const FIXED_TYPES = ['container', 'position', 'position2', 'sztp', 'weight', 'pol', 'pod']
  const FIXED_LABELS: Record<string, string> = {
    container: 'CONTAINER', position: 'POSITION', position2: 'POS.2',
    sztp: 'SZTP', weight: 'WEIGHT', pol: 'POL', pod: 'POD',
  }

  const foundTypes = new Set<string>()
  const parsedRows: { [type: string]: string; otros: string }[] = []

  for (const line of dataLines) {
    const tokens = line.split(/\s+/).filter(t => t.trim() !== '')
    const row: { [type: string]: string; otros: string } = { otros: '' }
    let positionCount = 0

    for (const token of tokens) {
      let matched = false

      for (const matcher of TOKEN_MATCHERS) {
        if (matcher.type === 'position2' && positionCount === 0) continue
        if (matcher.type === 'position' && positionCount >= 1) continue

        const result = matcher.test(token)
        if (result !== null) {
          // If this type already has a value, don't overwrite — move to OTROS
          if (row[matcher.type] && row[matcher.type] !== '') {
            row.otros = row.otros ? row.otros + ' ' + token : token
            foundTypes.add('otros')
            matched = true
            break
          }
          if (matcher.type === 'position' || matcher.type === 'position2') {
            positionCount++
          }
          row[matcher.type] = result
          foundTypes.add(matcher.type)
          matched = true
          break
        }
      }

      if (!matched) {
        row.otros = row.otros ? row.otros + ' ' + token : token
        foundTypes.add('otros')
      }
    }

    parsedRows.push(row)
  }

  const activeTypes = FIXED_TYPES.filter(t => foundTypes.has(t))
  if (foundTypes.has('otros')) activeTypes.push('otros')

  const columns: ParsedColumn[] = activeTypes.map(type => ({
    name: FIXED_LABELS[type] || 'OTROS',
    type: type,
    isExtra: type === 'otros',
    presence: 0,
  }))

  const dataRows: string[][] = parsedRows.map(row =>
    activeTypes.map(type => row[type] || '')
  )

  for (let c = 0; c < columns.length; c++) {
    const present = dataRows.filter(r => r[c] && r[c].trim() !== '').length
    columns[c].presence = Math.round((present / dataRows.length) * 100)
  }

  return { columns, dataRows, hasHeader, headerLine }
}

const COL_TYPE_COLORS: Record<string, { text: string; border: string }> = {
  container: { text: 'text-[#3E7BDE] font-bold', border: 'border-[#3E7BDE]/30' },
  position: { text: 'text-[#7C3AED] font-bold', border: 'border-[#7C3AED]/30' },
  position2: { text: 'text-[#9333EA] font-bold', border: 'border-[#9333EA]/30' },
  weight: { text: 'text-[#F97316] font-bold', border: 'border-[#F97316]/30' },
  pod: { text: 'text-[#059669] font-bold', border: 'border-[#059669]/30' },
  pol: { text: 'text-[#0891B2] font-bold', border: 'border-[#0891B2]/30' },
  sztp: { text: 'text-[#CA8A04] font-bold', border: 'border-[#CA8A04]/30' },
  otros: { text: 'text-[#FFB020] font-bold', border: 'border-[#FFB020]/30' },
}

// Hex colors for HTML clipboard copy (Excel/Sheets compatible)
const COL_TYPE_HEX: Record<string, { text: string; bg: string }> = {
  container: { text: '#3E7BDE', bg: '#FFFFFF' },
  position: { text: '#7C3AED', bg: '#FFFFFF' },
  position2: { text: '#9333EA', bg: '#FFFFFF' },
  weight: { text: '#F97316', bg: '#FFFFFF' },
  pod: { text: '#059669', bg: '#FFFFFF' },
  pol: { text: '#0891B2', bg: '#FFFFFF' },
  sztp: { text: '#CA8A04', bg: '#FFFFFF' },
  otros: { text: '#FFB020', bg: '#FFFFFF' },
}

function getColTypeStyle(type: string) {
  return COL_TYPE_COLORS[type] || COL_TYPE_COLORS.otros
}

function PdfColumnSeparator() {
  const [input, setInput] = useState('')
  const [outputSep, setOutputSep] = useState<'tab' | 'comma' | 'pipe'>('tab')
  const [expandedCol, setExpandedCol] = useState<number | null>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const prevLength = useRef(0)
  const { toast } = useToast()

  const parsed = useMemo(() => pdfSmartParse(input), [input])
  const { columns, dataRows, hasHeader, headerLine } = parsed
  const hasData = input.trim() !== '' && dataRows.length > 0

  useEffect(() => {
    if (input.length > prevLength.current + 10 && dataRows.length > 0) {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    prevLength.current = input.length
  }, [input, dataRows.length])

  const outputText = useMemo(() => {
    if (dataRows.length === 0) return ''
    const sepChar = outputSep === 'tab' ? '\t' : outputSep === 'comma' ? ',' : ' | '
    const headerLineOut = columns.map(c => c.name).join(sepChar)
    const dataLines = dataRows.map(row => row.join(sepChar))
    return [headerLineOut, ...dataLines].join('\n')
  }, [columns, dataRows, outputSep])

  const handleCopyOutput = useCallback(async () => {
    if (!outputText) return
    try {
      await navigator.clipboard.writeText(outputText)
      toast({ description: 'Resultado copiado al portapapeles', duration: 2000 })
    } catch { toast({ description: 'Error al copiar', variant: 'destructive', duration: 2000 }) }
  }, [outputText, toast])

  const handleCopyWithColors = useCallback(async () => {
    if (dataRows.length === 0 || columns.length === 0) return
    try {
      // Build HTML table with inline styles for Excel/Sheets compatibility
      // - font-size:14px for larger text when pasted
      // - mso-number-format:'\@' forces Excel to treat content as text (no auto-conversion)
      // - white-space:nowrap keeps cells adjusted to content width
      const headerCells = columns.map(col => {
        const hex = COL_TYPE_HEX[col.type] || COL_TYPE_HEX.otros
        return `<th style="background-color:${hex.bg};color:${hex.text};font-weight:bold;padding:6px 12px;border:1px solid #D8DFE8;font-family:monospace;font-size:14px;mso-number-format:'\\@';white-space:nowrap;">${col.name}</th>`
      }).join('')
      const dataCells = dataRows.map(row =>
        '<tr>' + columns.map((col, ci) => {
          const hex = COL_TYPE_HEX[col.type] || COL_TYPE_HEX.otros
          const val = row[ci] || ''
          return `<td style="background-color:${hex.bg};color:${hex.text};font-weight:bold;padding:5px 12px;border:1px solid #D8DFE8;font-family:monospace;font-size:14px;mso-number-format:'\\@';white-space:nowrap;">${val}</td>`
        }).join('') + '</tr>'
      ).join('')
      const htmlTable = `<table style="border-collapse:collapse;">${headerCells}${dataCells}</table>`
      // Also build plain text as fallback
      const sepChar = outputSep === 'tab' ? '\t' : outputSep === 'comma' ? ',' : ' | '
      const plainText = [columns.map(c => c.name).join(sepChar), ...dataRows.map(r => r.join(sepChar))].join('\n')
      const blob = new Blob([htmlTable], { type: 'text/html' })
      const textBlob = new Blob([plainText], { type: 'text/plain' })
      await navigator.clipboard.write([new ClipboardItem({ 'text/html': blob, 'text/plain': textBlob })])
      toast({ description: 'Copiado con colores (pega en Excel/Sheets)', duration: 2000 })
    } catch {
      // Fallback: copy plain text if HTML clipboard not supported
      try {
        await navigator.clipboard.writeText(outputText)
        toast({ description: 'Copiado sin colores (navegador no soporta HTML clipboard)', duration: 3000 })
      } catch { toast({ description: 'Error al copiar', variant: 'destructive', duration: 2000 }) }
    }
  }, [columns, dataRows, outputSep, outputText, toast])

  const mainCols = columns.filter(c => !c.isExtra)
  const extraCols = columns.filter(c => c.isExtra)

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-full bg-[#EBF2FC] flex items-center justify-center">
          <Columns3 className="h-5 w-5 text-[#3E7BDE]" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-[#1A2332]">Separador de Columnas PDF</h2>
          <p className="text-sm text-[#6B7A8D]">
            Pega texto de un PDF y separa automaticamente contenedores, posiciones, pesos, puertos y tipos. El resto va a OTROS.
          </p>
        </div>
      </div>

      {hasData && (
        <div ref={resultsRef} className="space-y-4 animate-fade-in-up">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {hasHeader ? (
                <Badge variant="secondary" className="bg-[#059669]/10 text-[#059669] border-[#059669]/20 text-xs">
                  Cabecera detectada
                </Badge>
              ) : (
                <Badge variant="secondary" className="bg-[#6B7A8D]/10 text-[#6B7A8D] border-[#6B7A8D]/20 text-xs">
                  Sin cabecera
                </Badge>
              )}
              {headerLine && (
                <span className="text-xs text-[#6B7A8D] font-mono truncate max-w-xs">{headerLine}</span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-[#6B7A8D]">Salida:</span>
              <div className="flex bg-[#F5F7FA] border border-[#D8DFE8] rounded-md overflow-hidden">
                {([['tab', 'TAB'], ['comma', 'CSV'], ['pipe', 'TXT']] as const).map(([val, label]) => (
                  <button key={val} onClick={() => setOutputSep(val)} className={`px-3 py-1.5 text-xs font-semibold transition-all ${outputSep === val ? 'bg-white text-[#3E7BDE]' : 'text-[#6B7A8D] hover:text-[#1A2332]'}`}>{label}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white border border-[#D8DFE8] rounded-lg p-3 text-center">
              <div className="text-2xl font-bold font-mono text-[#3E7BDE]">{dataRows.length}</div>
              <div className="text-xs text-[#6B7A8D] mt-1">Filas</div>
            </div>
            <div className="bg-white border border-[#D8DFE8] rounded-lg p-3 text-center">
              <div className="text-2xl font-bold font-mono text-[#7C3AED]">{mainCols.length}</div>
              <div className="text-xs text-[#6B7A8D] mt-1">Col. principales</div>
            </div>
            <div className="bg-white border border-[#D8DFE8] rounded-lg p-3 text-center">
              <div className="text-2xl font-bold font-mono text-[#FFB020]">{extraCols.length}</div>
              <div className="text-xs text-[#6B7A8D] mt-1">OTROS</div>
            </div>
          </div>

          {columns.length > 0 && (
            <Card className="bg-white border-[#D8DFE8] shadow-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Columnas detectadas por contenido
                </CardTitle>
                <CardDescription className="text-xs text-[#6B7A8D]">
                  Cada palabra se clasifica automaticamente por su formato. Lo que no coincida va a OTROS al final.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {columns.map((col, i) => {
                    const style = getColTypeStyle(col.type)
                    const isExpanded = expandedCol === i
                    return (
                      <div key={i} className="flex flex-col">
                        <button
                          onClick={() => setExpandedCol(isExpanded ? null : i)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold transition-all bg-[#F5F7FA] ${style.border} ${style.text} hover:opacity-80`}
                        >
                          <span>{col.name}</span>
                          <span className="text-[9px] font-normal opacity-60">{col.presence}%</span>
                          {col.isExtra && <span className="text-[9px] font-bold ml-0.5">EXTRA</span>}
                        </button>
                        {isExpanded && (
                          <div className="mt-1 bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-2 max-w-48 animate-fade-in-up">
                            <div className="text-[10px] text-[#6B7A8D] mb-1">Tipo: <span className={style.text}>{col.type}</span></div>
                            <div className="text-[10px] text-[#6B7A8D] mb-1">Presencia: {col.presence}% ({dataRows.filter(r => r[i] && r[i].trim()).length}/{dataRows.length} filas)</div>
                            <div className="text-[10px] text-[#6B7A8D] font-mono leading-relaxed max-h-20 overflow-y-auto">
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

          {columns.length > 0 && dataRows.length > 0 && (
            <Card className="bg-white border-[#D8DFE8] shadow-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2">
                  <Table2 className="h-4 w-4" />
                  Vista previa
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto max-h-72">
                  <table className="w-full border-collapse text-xs font-mono bg-white">
                    <thead>
                      <tr>
                        <th className="bg-[#F5F7FA] border border-[#D8DFE8] p-1.5 text-[#6B7A8D] text-center w-8">#</th>
                        {columns.map((col, c) => {
                          const style = getColTypeStyle(col.type)
                          return (
                            <th key={c} className={`bg-[#F5F7FA] border border-[#D8DFE8] p-1.5 text-center transition-all select-none ${style.text}`}>
                              <div className="flex flex-col items-center gap-0.5">
                                <span className="font-bold text-[10px]">{col.name}</span>
                                <span className="text-[9px] font-normal opacity-60">{col.type}</span>
                              </div>
                            </th>
                          )
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {dataRows.slice(0, 50).map((row, ri) => (
                        <tr key={ri} className="hover:bg-[#F5F7FA]/50">
                          <td className="bg-[#F5F7FA] border border-[#D8DFE8] p-1 text-[#6B7A8D] text-center">{ri + 1}</td>
                          {columns.map((col, c) => {
                            const style = getColTypeStyle(col.type)
                            return (
                              <td key={c} className={`bg-white border border-[#D8DFE8] p-1.5 max-w-[200px] truncate ${
                                col.isExtra
                                  ? 'text-[#FFB020] font-bold'
                                  : row[c] && row[c].trim()
                                    ? style.text
                                    : 'text-[#B0BAC9]'
                              }`}>
                                {row[c] || ''}
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {dataRows.length > 50 && (
                    <div className="text-center text-xs text-[#6B7A8D] py-2">Mostrando 50 de {dataRows.length} filas</div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {columns.length > 0 && dataRows.length > 0 && (
            <Card className="bg-white border-[#D8DFE8] shadow-none">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Resultado
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={handleCopyWithColors} disabled={!outputText} className="border-[#3E7BDE]/30 hover:border-[#3E7BDE] hover:text-[#3E7BDE] text-[#3E7BDE] bg-[#EBF2FC]/50 transition-all duration-200 text-xs h-7">
                      <Copy className="h-3 w-3 mr-1" /> Con colores
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleCopyOutput} disabled={!outputText} className="border-[#D8DFE8] hover:border-[#3E7BDE] hover:text-[#3E7BDE] text-[#6B7A8D] bg-white transition-all duration-200 text-xs h-7">
                      <Copy className="h-3 w-3 mr-1" /> Sin colores
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-4 font-mono text-sm text-[#3E7BDE] whitespace-pre select-all max-h-64 overflow-auto leading-relaxed">
                  {outputText}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {input.trim() !== '' && dataRows.length === 0 && columns.length === 0 && (
        <div className="flex items-center gap-2 text-[#6B7A8D] text-sm py-4 justify-center bg-white border border-[#D8DFE8] rounded-lg animate-fade-in-up">
          <AlertCircle className="h-4 w-4" />No se detectaron datos en el texto
        </div>
      )}

      <Card className="bg-white border-[#D8DFE8] shadow-none">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Texto del PDF
            </CardTitle>
            {input && (
              <Button variant="ghost" size="sm" onClick={() => setInput('')} className="text-[#6B7A8D] hover:text-[#9C2007] hover:bg-transparent h-7 text-xs">
                <Eraser className="h-3 w-3 mr-1" />Limpiar
              </Button>
            )}
          </div>
          <CardDescription className="text-xs text-[#6B7A8D]">
            Pega aqui el texto copiado del PDF. Se buscaran automaticamente contenedores, posiciones (5-6 digitos, se rellena con 0), pesos (1-2 decimales), puertos (5 chars) y SZTP (4 chars). Todo lo demas (incluidos operadores de 3 chars) va a la columna OTROS al final.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={"Pega aqui el texto copiado del PDF...\n\nEjemplo:\nCONTAINER  POSITION  POD    POL    SZTP  WEIGHT\nMSKU1234567  42030  ESGVA  ESVLC  40HC  25.5\nTRLU7654321  150604  ESBCN  ESVLC  22G1  18.2  RF -18\nCSLO9876543  42030  ESGVA  ESVLC  45R1  22.1  H  IMCO"}
            className="min-h-[180px] bg-[#F5F7FA] border-[#D8DFE8] text-[#1A2332] placeholder:text-[#6B7A8D] font-mono text-sm focus:border-[#3E7BDE] focus:ring-[#3E7BDE]/20 resize-y"
          />
        </CardContent>
      </Card>

      <div className="flex items-start gap-2 text-xs text-[#6B7A8D] bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-3">
        <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-[#1A2332]">Como funciona:</span> Busca cada palabra por su formato: <span className="text-[#3E7BDE]">Contenedor</span> (4L+7D), <span className="text-[#7C3AED]">Posicion</span> (5-6 digitos, si tiene 5 se anade un 0), <span className="text-[#F97316]">Peso</span> (0-99 con 1-2 decimales), <span className="text-[#059669]">Puerto</span> (5 chars UN/LOCODE), <span className="text-[#CA8A04]">SZTP</span> (4 chars). Si hay cambio de posicion, la 2a va a POS.2. <span className="text-[#FFB020] font-semibold">Todo lo demas (H, DG, RF, OPR, temperaturas, instrucciones...) va a OTROS al final.</span>
        </div>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════════
   OCR READER
   ════════════════════════════════════════════════ */
function OcrReader() {
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [extractedText, setExtractedText] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const resultsRef = useRef<HTMLDivElement>(null)
  const dropRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const handleImageProcess = useCallback(async (dataUrl: string) => {
    setImagePreview(dataUrl)
    setIsLoading(true)
    setError(null)
    setExtractedText('')
    try {
      const response = await fetch('/api/ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: dataUrl }),
      })
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}))
        throw new Error(errData.error || 'Error al procesar la imagen')
      }
      const data = await response.json()
      setExtractedText(data.text || '')
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100)
    } catch (err: any) {
      setError(err.message || 'Error al procesar la imagen')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const handlePaste = useCallback(async (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      if (item.type.startsWith('image/')) {
        e.preventDefault()
        const file = item.getAsFile()
        if (!file) continue
        const reader = new FileReader()
        reader.onload = (ev) => { handleImageProcess(ev.target?.result as string) }
        reader.readAsDataURL(file)
        return
      }
    }
  }, [handleImageProcess])

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = (ev) => { handleImageProcess(ev.target?.result as string) }
    reader.readAsDataURL(file)
  }, [handleImageProcess])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation()
    const file = e.dataTransfer.files?.[0]
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = (ev) => { handleImageProcess(ev.target?.result as string) }
    reader.readAsDataURL(file)
  }, [handleImageProcess])

  const handleCopyText = useCallback(async () => {
    if (!extractedText) return
    try { await navigator.clipboard.writeText(extractedText); setCopied(true); toast({ description: 'Texto copiado', duration: 2000 }); setTimeout(() => setCopied(false), 2000) }
    catch { toast({ description: 'Error al copiar', variant: 'destructive', duration: 2000 }) }
  }, [extractedText, toast])

  const handleClear = useCallback(() => { setImagePreview(null); setExtractedText(''); setError(null); if (fileInputRef.current) fileInputRef.current.value = '' }, [])

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-full bg-[#EBF2FC] flex items-center justify-center"><ScanLine className="h-5 w-5 text-[#3E7BDE]" /></div>
        <div><h2 className="text-lg font-bold text-[#1A2332]">OCR - Lector de Texto</h2><p className="text-sm text-[#6B7A8D]">Pega o sube una imagen y extrae automaticamente el texto</p></div>
      </div>
      {extractedText && (
        <div ref={resultsRef} className="space-y-4 animate-fade-in-up">
          <Card className="bg-white border-[#D8DFE8] shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><FileText className="h-4 w-4" />Texto extraido</CardTitle>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={handleCopyText} className="border-[#3E7BDE]/30 hover:border-[#3E7BDE] hover:text-[#3E7BDE] text-[#3E7BDE] bg-[#EBF2FC]/50 text-xs h-7">{copied ? <Check className="h-3 w-3 mr-1" /> : <Copy className="h-3 w-3 mr-1" />}{copied ? 'Copiado' : 'Copiar texto'}</Button>
                  <Button variant="ghost" size="sm" onClick={handleClear} className="text-[#6B7A8D] hover:text-[#9C2007] hover:bg-transparent h-7 text-xs"><Eraser className="h-3 w-3 mr-1" />Limpiar</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent><div className="bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-4 font-mono text-sm text-[#1A2332] whitespace-pre-wrap select-all max-h-96 overflow-auto leading-relaxed">{extractedText}</div></CardContent>
          </Card>
        </div>
      )}
      <Card className="bg-white border-[#D8DFE8] shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><ScanLine className="h-4 w-4" />Imagen</CardTitle>
            {imagePreview && <Button variant="ghost" size="sm" onClick={handleClear} className="text-[#6B7A8D] hover:text-[#9C2007] hover:bg-transparent h-7 text-xs"><Eraser className="h-3 w-3 mr-1" />Limpiar</Button>}
          </div>
          <CardDescription className="text-xs text-[#6B7A8D]">Pega una imagen (Ctrl+V), arrastra y suelta, o haz clic en subir.</CardDescription>
        </CardHeader>
        <CardContent>
          <div ref={dropRef} onPaste={handlePaste} onDrop={handleDrop} onDragOver={(e) => { e.preventDefault(); e.stopPropagation() }} tabIndex={0}
            className={`relative min-h-[200px] border-2 border-dashed rounded-lg flex flex-col items-center justify-center transition-all duration-200 focus:border-[#3E7BDE] focus:bg-[#EBF2FC]/30 ${imagePreview ? 'border-[#3E7BDE]/30 p-4' : 'border-[#D8DFE8] hover:border-[#3E7BDE]/50 hover:bg-[#F5F7FA]/50 cursor-pointer'}`}
            onClick={() => !imagePreview && fileInputRef.current?.click()}>
            {isLoading && <div className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center z-10 rounded-lg"><div className="animate-spin h-10 w-10 border-4 border-[#3E7BDE]/20 border-t-[#3E7BDE] rounded-full mb-3" /><span className="text-sm text-[#6B7A8D] font-semibold">Extrayendo texto...</span></div>}
            {imagePreview ? (
              <div className="w-full flex flex-col items-center gap-3"><img src={imagePreview} alt="Imagen subida" className="max-h-64 rounded-md object-contain shadow-sm" /><div className="text-xs text-[#6B7A8D]">Imagen cargada. Pega otra o arrastra un nuevo archivo para reemplazar.</div></div>
            ) : (
              <div className="flex flex-col items-center gap-3 p-6"><div className="w-16 h-16 rounded-full bg-[#EBF2FC] flex items-center justify-center"><Upload className="h-8 w-8 text-[#3E7BDE]" /></div><div className="text-center"><p className="text-sm font-semibold text-[#1A2332]">Arrastra una imagen aqui</p><p className="text-xs text-[#6B7A8D] mt-1">o haz clic para seleccionar un archivo</p></div><div className="flex items-center gap-2 text-xs text-[#6B7A8D]"><div className="h-px flex-1 bg-[#D8DFE8] min-w-8" /><span>o pega con Ctrl+V</span><div className="h-px flex-1 bg-[#D8DFE8] min-w-8" /></div></div>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </div>
        </CardContent>
      </Card>
      {error && <div className="flex items-center gap-2 text-[#9C2007] text-sm py-3 px-4 bg-[#FDF0ED] border border-[#9C2007]/20 rounded-lg animate-fade-in-up"><AlertCircle className="h-4 w-4 flex-shrink-0" /><span>{error}</span></div>}
      <div className="flex items-start gap-2 text-xs text-[#6B7A8D] bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-3"><Info className="h-4 w-4 flex-shrink-0 mt-0.5" /><div><span className="font-semibold text-[#1A2332]">Como funciona:</span> Pega una imagen desde el portapapeles (Ctrl+V), arrastra y suelta un archivo, o subelo desde tu dispositivo. La herramienta extraera todo el texto visible en la imagen.</div></div>
    </div>
  )
}

/* ════════════════════════════════════════════════
   CHATBOT FLOATING WIDGET
   ════════════════════════════════════════════════ */
function ChatBot() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(!open)} className="fixed bottom-5 right-5 z-50 w-12 h-12 rounded-full bg-[#3E7BDE] text-white shadow-lg hover:bg-[#2D6BC9] transition-all duration-200 flex items-center justify-center hover:scale-105 active:scale-95" title="Abrir chat">
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
      </button>
      {open && (
        <div className="fixed bottom-20 right-5 z-50 w-96 h-[500px] bg-white rounded-xl shadow-2xl border border-[#D8DFE8] overflow-hidden animate-fade-in-up flex flex-col">
          <div className="bg-[#1A2332] px-4 py-2.5 flex items-center justify-between"><span className="text-white text-sm font-semibold">Asistente</span><button onClick={() => setOpen(false)} className="text-[#8A9AB5] hover:text-white transition-colors"><X className="h-4 w-4" /></button></div>
          <iframe src="https://msrapp-ai.space.z.ai/" className="flex-1 w-full border-0" title="Chatbot" />
        </div>
      )}
    </>
  )
}

/* ════════════════════════════════════════════════
   MAIN PAGE WITH LEFT SIDEBAR
   ════════════════════════════════════════════════ */
type AppTab = 'home' | 'extractor' | 'comparator' | 'separator' | 'ocr' | 'chat'

const NAV_ITEMS: { id: AppTab; label: string; icon: React.ElementType }[] = [
  { id: 'home', label: 'Inicio', icon: Container },
  { id: 'extractor', label: 'Extractor', icon: Search },
  { id: 'comparator', label: 'Comparador', icon: ArrowLeftRight },
  { id: 'separator', label: 'Tablas', icon: Columns3 },
  { id: 'ocr', label: 'OCR', icon: ScanLine },
]

export default function Home() {
  const [activeTab, setActiveTab] = useState<AppTab>('home')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const mainRef = useRef<HTMLDivElement>(null)

  const handleNavClick = useCallback((id: AppTab) => {
    setActiveTab(id)
    setSidebarOpen(false)
    mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return (
    <div className="min-h-screen flex bg-[#F5F7FA]">
      {activeTab !== 'home' && (
      <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden fixed top-3 left-3 z-50 p-2 rounded-md bg-white border border-[#D8DFE8] shadow-sm">
        {sidebarOpen ? <X className="h-5 w-5 text-[#1A2332]" /> : <Menu className="h-5 w-5 text-[#1A2332]" />}
      </button>
      )}
      {sidebarOpen && <div className="lg:hidden fixed inset-0 bg-black/30 z-30" onClick={() => setSidebarOpen(false)} />}
      {activeTab !== 'home' && (
      <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-56 bg-[#1A2332] flex flex-col transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="px-5 py-4 border-b border-[#2A3A50]">
          <div className="flex items-center gap-3"><span className="logo-gradient text-lg font-black tracking-tight">MSaYYeS</span></div>
          <div className="mt-1 font-extrabold tracking-wide" style={{ fontSize: '.85rem', color: '#E8ECF1' }}><span style={{ color: '#a31515' }}>B</span>asic <span style={{ color: '#a31515' }}>T</span>ools</div>
        </div>
        <div className="mx-4 border-t border-[#a31515]/40" />
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return <button key={item.id} onClick={() => handleNavClick(item.id)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-semibold transition-all duration-150 ${isActive ? 'bg-[#3E7BDE] text-white shadow-sm' : 'text-[#8A9AB5] hover:bg-[#2A3545] hover:text-[#E8ECF1]'}`}><Icon className="h-4.5 w-4.5" />{item.label}</button>
          })}
        </nav>
        <div className="px-5 py-3 border-t border-[#2A3A50] text-[10px] text-[#4A5A6D]">&copy; 2026 MSaYYeS</div>
      </aside>
      )}
      <main ref={mainRef} className="flex-1 min-h-screen overflow-y-auto">
        {activeTab !== 'home' && (
        <header className="sticky top-0 z-20 bg-[#1A2332] border-b border-[#2A3A50] px-4 py-3 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 lg:gap-0">
              <div className="lg:hidden w-10" />
              <h1 className="text-xl font-bold tracking-wide">
                {(() => { const label = NAV_ITEMS.find(n => n.id === activeTab)?.label || ''; return <>{label.split('').map((ch, i) => { const isHighlighted = i === 0 || (i > 0 && label[i - 1] === ' '); return <span key={i} style={isHighlighted ? { color: '#a31515' } : {}} className={!isHighlighted ? 'text-white' : ''}>{ch}</span> })}</> })()}
              </h1>
            </div>
            <div className="text-xs text-[#8A9AB5]">Herramientas de contenedor</div>
          </div>
        </header>
        )}
        <div className={activeTab === 'home' ? '' : 'px-4 py-6 lg:px-8 max-w-4xl mx-auto'}>
          {activeTab === 'home' && (
            <div className="min-h-[calc(100vh-52px)] flex flex-col items-center justify-center bg-[#1A2332] px-6 py-12">
              <div className="text-center mb-16">
                <h1 className="logo-gradient text-6xl sm:text-7xl font-black tracking-tight mb-3">MSaYYeS</h1>
                <div className="text-2xl sm:text-3xl font-extrabold tracking-wide" style={{ color: '#E8ECF1' }}><span style={{ color: '#a31515' }}>B</span>asic <span style={{ color: '#a31515' }}>T</span>ools</div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5 max-w-4xl w-full">
                {[
                  { id: 'extractor' as AppTab, label: 'Extractor', desc: 'Numeros de contenedor', icon: Search, color: '#3E7BDE' },
                  { id: 'comparator' as AppTab, label: 'Comparador', desc: 'Comparar listas', icon: ArrowLeftRight, color: '#5B9AE8' },
                  { id: 'separator' as AppTab, label: 'Tablas', desc: 'Separar columnas PDF', icon: Columns3, color: '#7C3AED' },
                  { id: 'ocr' as AppTab, label: 'OCR', desc: 'Leer texto de imagen', icon: ScanLine, color: '#059669' },
                  { id: 'chat' as AppTab, label: 'Chat', desc: 'Asistente IA', icon: MessageCircle, color: '#EA580C' },
                ].map(app => {
                  const Icon = app.icon
                  return (
                    <button key={app.id} onClick={() => { if (app.id === 'chat') { window.open('https://msrapp-ai.space.z.ai/', '_blank') } else { handleNavClick(app.id) } }}
                      className="group flex flex-col items-center gap-3 bg-[#2A3545] hover:bg-[#323F52] border border-[#3A4A5C] rounded-xl p-6 transition-all duration-200 hover:scale-105 hover:shadow-lg active:scale-95">
                      <div className="w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-200 group-hover:scale-110" style={{ backgroundColor: app.color + '1A' }}><Icon className="h-8 w-8" style={{ color: app.color }} /></div>
                      <div className="text-center"><div className="text-white font-bold text-sm">{app.label}</div><div className="text-[#8A9AB5] text-[10px] mt-0.5">{app.desc}</div></div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
          {activeTab === 'extractor' && <ContainerExtractor />}
          {activeTab === 'comparator' && <ContainerComparator />}
          {activeTab === 'separator' && <PdfColumnSeparator />}
          {activeTab === 'ocr' && <OcrReader />}
        </div>
      </main>
      <ChatBot />
    </div>
  )
}
