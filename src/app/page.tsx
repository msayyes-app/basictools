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
  Table2,
  Tag,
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

const COL_TYPE_COLORS: Record<string, { text: string; bg: string; border: string }> = {
  container: { text: 'text-[#60A5FA]', bg: 'bg-[#60A5FA]/10', border: 'border-[#60A5FA]/30' },
  position: { text: 'text-[#A78BFA]', bg: 'bg-[#A78BFA]/10', border: 'border-[#A78BFA]/30' },
  position2: { text: 'text-[#C084FC]', bg: 'bg-[#C084FC]/10', border: 'border-[#C084FC]/30' },
  weight: { text: 'text-[#F97316]', bg: 'bg-[#F97316]/10', border: 'border-[#F97316]/30' },
  pod: { text: 'text-[#34D399]', bg: 'bg-[#34D399]/10', border: 'border-[#34D399]/30' },
  pol: { text: 'text-[#2DD4BF]', bg: 'bg-[#2DD4BF]/10', border: 'border-[#2DD4BF]/30' },
  sztp: { text: 'text-[#FBBF24]', bg: 'bg-[#FBBF24]/10', border: 'border-[#FBBF24]/30' },
  otros: { text: 'text-[#FFB020]', bg: 'bg-[#FFB020]/10', border: 'border-[#FFB020]/30' },
}

// Hex colors for HTML clipboard copy (Excel/Sheets compatible)
const COL_TYPE_HEX: Record<string, { text: string; bg: string }> = {
  container: { text: '#60A5FA', bg: '#1A2E4A' },
  position: { text: '#A78BFA', bg: '#1E1838' },
  position2: { text: '#C084FC', bg: '#221A3A' },
  weight: { text: '#F97316', bg: '#2A1A0A' },
  pod: { text: '#34D399', bg: '#0A2A1E' },
  pol: { text: '#2DD4BF', bg: '#0A2A28' },
  sztp: { text: '#FBBF24', bg: '#2A240A' },
  otros: { text: '#FFB020', bg: '#2A1E0A' },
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
      const headerCells = columns.map(col => {
        const hex = COL_TYPE_HEX[col.type] || COL_TYPE_HEX.otros
        return `<th style="background-color:${hex.bg};color:${hex.text};font-weight:bold;padding:4px 8px;border:1px solid #1C2E52;font-family:monospace;font-size:11px;">${col.name}</th>`
      }).join('')
      const dataCells = dataRows.map(row =>
        '<tr>' + columns.map((col, ci) => {
          const hex = COL_TYPE_HEX[col.type] || COL_TYPE_HEX.otros
          const val = row[ci] || ''
          return `<td style="background-color:${hex.bg};color:${hex.text};padding:3px 8px;border:1px solid #1C2E52;font-family:monospace;font-size:11px;">${val}</td>`
        }).join('') + '</tr>'
      ).join('')
      const htmlTable = `<table>${headerCells}${dataCells}</table>`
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
        <div className="w-10 h-10 rounded-full bg-[#60A5FA]/10 flex items-center justify-center">
          <Columns3 className="h-5 w-5 text-[#60A5FA]" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-[#E0E8F5]">Separador de Columnas PDF</h2>
          <p className="text-sm text-[#7A8EB0]">
            Pega texto de un PDF y separa automaticamente contenedores, posiciones, pesos, puertos y tipos. El resto va a OTROS.
          </p>
        </div>
      </div>

      {hasData && (
        <div ref={resultsRef} className="space-y-4 animate-fade-in-up">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {hasHeader ? (
                <Badge variant="secondary" className="bg-[#34D399]/10 text-[#34D399] border-[#34D399]/20 text-xs">
                  Cabecera detectada
                </Badge>
              ) : (
                <Badge variant="secondary" className="bg-[#4A5E80]/10 text-[#4A5E80] border-[#4A5E80]/20 text-xs">
                  Sin cabecera
                </Badge>
              )}
              {headerLine && (
                <span className="text-xs text-[#4A5E80] font-mono truncate max-w-xs">{headerLine}</span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-[#7A8EB0]">Salida:</span>
              <div className="flex bg-[#0F1A36] border border-[#1C2E52] rounded-md overflow-hidden">
                {([['tab', 'TAB'], ['comma', 'CSV'], ['pipe', 'TXT']] as const).map(([val, label]) => (
                  <button key={val} onClick={() => setOutputSep(val)} className={`px-3 py-1.5 text-xs font-semibold transition-all ${outputSep === val ? 'bg-[#162040] text-[#60A5FA]' : 'text-[#4A5E80] hover:text-[#7A8EB0]'}`}>{label}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#0A1128] border border-[#1C2E52] rounded-lg p-3 text-center">
              <div className="text-2xl font-bold font-mono text-[#60A5FA]">{dataRows.length}</div>
              <div className="text-xs text-[#4A5E80] mt-1">Filas</div>
            </div>
            <div className="bg-[#0A1128] border border-[#1C2E52] rounded-lg p-3 text-center">
              <div className="text-2xl font-bold font-mono text-[#00E5FF]">{mainCols.length}</div>
              <div className="text-xs text-[#4A5E80] mt-1">Col. principales</div>
            </div>
            <div className="bg-[#0A1128] border border-[#FFB020]/20 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold font-mono text-[#FFB020]">{extraCols.length}</div>
              <div className="text-xs text-[#4A5E80] mt-1">OTROS</div>
            </div>
          </div>

          {columns.length > 0 && (
            <Card className="bg-[#0A1128] border-[#1C2E52] shadow-none">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-[#7A8EB0] flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Columnas detectadas por contenido
                </CardTitle>
                <CardDescription className="text-xs text-[#4A5E80]">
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
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold transition-all ${style.bg} ${style.border} ${style.text} hover:opacity-80`}
                        >
                          <span>{col.name}</span>
                          <span className="text-[9px] font-normal opacity-60">{col.presence}%</span>
                          {col.isExtra && <span className="text-[9px] font-bold ml-0.5">EXTRA</span>}
                        </button>
                        {isExpanded && (
                          <div className="mt-1 bg-[#0F1A36] border border-[#1C2E52] rounded-md p-2 max-w-48 animate-fade-in-up">
                            <div className="text-[10px] text-[#4A5E80] mb-1">Tipo: <span className={style.text}>{col.type}</span></div>
                            <div className="text-[10px] text-[#4A5E80] mb-1">Presencia: {col.presence}% ({dataRows.filter(r => r[i] && r[i].trim()).length}/{dataRows.length} filas)</div>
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
                          return (
                            <th key={c} className={`border p-1.5 text-center transition-all select-none ${style.bg} ${style.border} ${style.text}`}>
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
                        <tr key={ri} className="hover:bg-[#0F1A36]/50">
                          <td className="bg-[#0F1A36] border border-[#1C2E52] p-1 text-[#4A5E80] text-center">{ri + 1}</td>
                          {columns.map((col, c) => {
                            const style = getColTypeStyle(col.type)
                            return (
                              <td key={c} className={`border p-1.5 max-w-[200px] truncate ${
                                col.isExtra
                                  ? 'bg-[#FFB020]/5 border-[#FFB020]/20 text-[#FFB020]/80'
                                  : row[c] && row[c].trim()
                                    ? `border-[#1C2E52] ${style.text}`
                                    : 'border-[#1C2E52] text-[#2A3050]'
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
                    <div className="text-center text-xs text-[#4A5E80] py-2">Mostrando 50 de {dataRows.length} filas</div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {columns.length > 0 && dataRows.length > 0 && (
            <Card className="bg-[#0A1128] border-[#1C2E52] shadow-none">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold text-[#7A8EB0] flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Resultado
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={handleCopyWithColors} disabled={!outputText} className="border-[#60A5FA]/30 hover:border-[#60A5FA] hover:text-[#60A5FA] text-[#60A5FA]/70 bg-[#60A5FA]/5 transition-all duration-200 text-xs h-7">
                      <Copy className="h-3 w-3 mr-1" /> Con colores
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleCopyOutput} disabled={!outputText} className="border-[#1C2E52] hover:border-[#60A5FA] hover:text-[#60A5FA] text-[#7A8EB0] bg-[#162040] transition-all duration-200 text-xs h-7">
                      <Copy className="h-3 w-3 mr-1" /> Sin colores
                    </Button>
                  </div>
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

      <Card className="bg-[#0A1128] border-[#1C2E52] shadow-none">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-[#7A8EB0] flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Texto del PDF
            </CardTitle>
            {input && (
              <Button variant="ghost" size="sm" onClick={() => setInput('')} className="text-[#4A5E80] hover:text-[#FF4444] hover:bg-transparent h-7 text-xs">
                <Eraser className="h-3 w-3 mr-1" />Limpiar
              </Button>
            )}
          </div>
          <CardDescription className="text-xs text-[#4A5E80]">
            Pega aqui el texto copiado del PDF. Se buscaran automaticamente contenedores, posiciones (5-6 digitos, se rellena con 0), pesos (1-2 decimales), puertos (5 chars) y SZTP (4 chars). Todo lo demas (incluidos operadores de 3 chars) va a la columna OTROS al final.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={"Pega aqui el texto copiado del PDF...\n\nEjemplo:\nCONTAINER  POSITION  POD    POL    SZTP  WEIGHT\nMSKU1234567  42030  ESGVA  ESVLC  40HC  25.5\nTRLU7654321  150604  ESBCN  ESVLC  22G1  18.2  RF -18\nCSLO9876543  42030  ESGVA  ESVLC  45R1  22.1  H  IMCO"}
            className="min-h-[180px] bg-[#0F1A36] border-[#1C2E52] text-[#E0E8F5] placeholder:text-[#4A5E80] font-mono text-sm focus:border-[#60A5FA] focus:ring-[#60A5FA]/20 resize-y"
          />
        </CardContent>
      </Card>

      <div className="flex items-start gap-2 text-xs text-[#4A5E80] bg-[#0F1A36] border border-[#1C2E52] rounded-md p-3">
        <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-[#7A8EB0]">Como funciona:</span> Busca cada palabra por su formato: <span className="text-[#60A5FA]">Contenedor</span> (4L+7D), <span className="text-[#A78BFA]">Posicion</span> (5-6 digitos, si tiene 5 se anade un 0), <span className="text-[#F97316]">Peso</span> (0-99 con 1-2 decimales), <span className="text-[#34D399]">Puerto</span> (5 chars UN/LOCODE), <span className="text-[#FBBF24]">SZTP</span> (4 chars). Si hay cambio de posicion, la 2a va a POS.2. <span className="text-[#FFB020] font-semibold">Todo lo demas (H, DG, RF, OPR, temperaturas, instrucciones...) va a OTROS al final.</span>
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
