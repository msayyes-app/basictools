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
   PDF COLUMN SEPARATOR
   ════════════════════════════════════════════════ */

type SeparatorMode = 'spaces' | 'tab' | 'comma'

function parseRows(text: string, sep: SeparatorMode): string[][] {
  const lines = text.split('\n').filter(l => l.trim() !== '')
  return lines.map(line => {
    if (sep === 'tab') return line.split('\t').filter(c => c.trim() !== '')
    if (sep === 'comma') return line.split(',').map(c => c.trim()).filter(c => c !== '')
    // spaces: split by 2+ consecutive spaces
    return line.split(/ {2,}/).filter(c => c.trim() !== '').map(c => c.trim())
  })
}

function PdfColumnSeparator() {
  const [input, setInput] = useState('')
  const [sepMode, setSepMode] = useState<SeparatorMode>('spaces')
  const [extraCols, setExtraCols] = useState<Set<number>>(new Set())
  const [outputSep, setOutputSep] = useState<'tab' | 'comma' | 'pipe'>('tab')
  const resultsRef = useRef<HTMLDivElement>(null)
  const prevLength = useRef(0)
  const { toast } = useToast()

  const rows = useMemo(() => parseRows(input, sepMode), [input, sepMode])
  const maxCols = useMemo(() => Math.max(0, ...rows.map(r => r.length)), [rows])

  // Column stats: how many rows have this column
  const colStats = useMemo(() => {
    const stats: number[] = []
    for (let c = 0; c < maxCols; c++) {
      stats[c] = rows.filter(r => r.length > c).length
    }
    return stats
  }, [rows, maxCols])

  // Detect likely extra columns (present in less than 50% of rows)
  const suggestedExtra = useMemo(() => {
    if (rows.length === 0) return new Set<number>()
    const threshold = rows.length * 0.5
    const s = new Set<number>()
    for (let c = 0; c < maxCols; c++) {
      if (colStats[c] < threshold) s.add(c)
    }
    return s
  }, [rows, maxCols, colStats])

  // Auto-suggest on first parse
  useEffect(() => {
    if (input.length > prevLength.current + 10 && rows.length > 0) {
      setExtraCols(suggestedExtra)
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    prevLength.current = input.length
  }, [input, rows.length, suggestedExtra])

  // Reorganized rows: main cols first, extra cols at end
  const reorganized = useMemo(() => {
    return rows.map(row => {
      const main: string[] = []
      const extra: string[] = []
      for (let c = 0; c < row.length; c++) {
        if (extraCols.has(c)) extra.push(row[c])
        else main.push(row[c])
      }
      return [...main, ...extra]
    })
  }, [rows, extraCols])

  const outputText = useMemo(() => {
    const sepChar = outputSep === 'tab' ? '\t' : outputSep === 'comma' ? ',' : ' | '
    return reorganized.map(row => row.join(sepChar)).join('\n')
  }, [reorganized, outputSep])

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

  const hasData = input.trim() !== '' && rows.length > 0

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-full bg-[#60A5FA]/10 flex items-center justify-center">
          <Columns3 className="h-5 w-5 text-[#60A5FA]" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-[#E0E8F5]">Separador de Columnas PDF</h2>
          <p className="text-sm text-[#7A8EB0]">
            Pega texto copiado de un PDF y reordena las columnas. Marca los campos extra para moverlos al final.
          </p>
        </div>
      </div>

      {/* Results ABOVE input */}
      {hasData && (
        <div ref={resultsRef} className="space-y-4 animate-fade-in-up">
          {/* Separator selector + output format */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-[#7A8EB0]">Separar por:</span>
              <div className="flex bg-[#0F1A36] border border-[#1C2E52] rounded-md overflow-hidden">
                {([['spaces', 'Espacios'], ['tab', 'Tabulador'], ['comma', 'Comas']] as [SeparatorMode, string][]).map(([val, label]) => (
                  <button key={val} onClick={() => { setSepMode(val); setExtraCols(new Set()) }} className={`px-3 py-1.5 text-xs font-semibold transition-all ${sepMode === val ? 'bg-[#162040] text-[#60A5FA]' : 'text-[#4A5E80] hover:text-[#7A8EB0]'}`}>{label}</button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-[#7A8EB0]">Salida:</span>
              <div className="flex bg-[#0F1A36] border border-[#1C2E52] rounded-md overflow-hidden">
                {([['tab', 'TAB'], ['comma', 'CSV'], ['pipe', 'TXT']] as ['tab' | 'comma' | 'pipe', string][]).map(([val, label]) => (
                  <button key={val} onClick={() => setOutputSep(val)} className={`px-3 py-1.5 text-xs font-semibold transition-all ${outputSep === val ? 'bg-[#162040] text-[#60A5FA]' : 'text-[#4A5E80] hover:text-[#7A8EB0]'}`}>{label}</button>
                ))}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#0A1128] border border-[#1C2E52] rounded-lg p-3 text-center">
              <div className="text-2xl font-bold font-mono text-[#60A5FA]">{rows.length}</div>
              <div className="text-xs text-[#4A5E80] mt-1">Filas</div>
            </div>
            <div className="bg-[#0A1128] border border-[#1C2E52] rounded-lg p-3 text-center">
              <div className="text-2xl font-bold font-mono text-[#00E5FF]">{maxCols - extraCols.size}</div>
              <div className="text-xs text-[#4A5E80] mt-1">Col. principales</div>
            </div>
            <div className="bg-[#0A1128] border border-[#FFB020]/20 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold font-mono text-[#FFB020]">{extraCols.size}</div>
              <div className="text-xs text-[#4A5E80] mt-1">Col. extra</div>
            </div>
          </div>

          {/* Column selector table */}
          {maxCols > 0 && (
            <Card className="bg-[#0A1128] border-[#1C2E52] shadow-none">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold text-[#7A8EB0] flex items-center gap-2">
                    <ArrowRightLeft className="h-4 w-4" />
                    Columnas detectadas
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setExtraCols(suggestedExtra)} className="text-[#4A5E80] hover:text-[#60A5FA] hover:bg-transparent text-xs h-6">
                      Auto detectar
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setExtraCols(new Set())} className="text-[#4A5E80] hover:text-[#FF4444] hover:bg-transparent text-xs h-6">
                      Ninguna extra
                    </Button>
                  </div>
                </div>
                <CardDescription className="text-xs text-[#4A5E80]">
                  Haz clic en la cabecera de una columna para marcarla como <span className="text-[#FFB020] font-semibold">extra</span> (se movera al final). Las columnas que solo aparecen en algunas filas se marcan automaticamente.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto max-h-72">
                  <table className="w-full border-collapse text-xs font-mono">
                    <thead>
                      <tr>
                        <th className="bg-[#0F1A36] border border-[#1C2E52] p-1.5 text-[#4A5E80] text-center w-8">#</th>
                        {Array.from({ length: maxCols }, (_, c) => (
                          <th
                            key={c}
                            onClick={() => toggleExtra(c)}
                            className={`border p-1.5 text-center cursor-pointer transition-all select-none ${
                              extraCols.has(c)
                                ? 'bg-[#FFB020]/15 border-[#FFB020]/40 text-[#FFB020]'
                                : 'bg-[#0F1A36] border-[#1C2E52] text-[#7A8EB0] hover:bg-[#162040] hover:text-[#60A5FA]'
                            }`}
                            title={extraCols.has(c) ? 'Clic para marcar como principal' : 'Clic para marcar como extra'}
                          >
                            <div className="flex flex-col items-center gap-0.5">
                              <span className="font-bold">Col {c + 1}</span>
                              <span className={`text-[9px] font-normal ${extraCols.has(c) ? 'text-[#FFB020]/70' : 'text-[#4A5E80]'}`}>
                                {colStats[c]}/{rows.length} filas
                              </span>
                              {extraCols.has(c) && <span className="text-[9px] font-semibold">EXTRA</span>}
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.slice(0, 50).map((row, ri) => (
                        <tr key={ri} className="hover:bg-[#0F1A36]/50">
                          <td className="bg-[#0F1A36] border border-[#1C2E52] p-1 text-[#4A5E80] text-center">{ri + 1}</td>
                          {Array.from({ length: maxCols }, (_, c) => (
                            <td key={c} className={`border p-1.5 ${
                              extraCols.has(c)
                                ? 'bg-[#FFB020]/5 border-[#FFB020]/20 text-[#FFB020]/80'
                                : row.length <= c
                                  ? 'border-[#1C2E52] text-[#2A3050]'
                                  : 'border-[#1C2E52] text-[#E0E8F5]'
                            }`}>
                              {row[c] || ''}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {rows.length > 50 && (
                    <div className="text-center text-xs text-[#4A5E80] py-2">
                      Mostrando 50 de {rows.length} filas
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Output */}
          {maxCols > 0 && (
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

      {input.trim() !== '' && rows.length === 0 && (
        <div className="flex items-center gap-2 text-[#4A5E80] text-sm py-4 justify-center bg-[#0A1128] border border-[#1C2E52] rounded-lg animate-fade-in-up">
          <AlertCircle className="h-4 w-4" />No se detectaron filas con el separador actual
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
            Copia y pega aqui el texto de un PDF. Las columnas se detectan automaticamente por espaciado multiple. Si alguna fila tiene campos adicionales, marcalos como extra para moverlos al final y alinear las columnas principales.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={"Pega aqui el texto copiado del PDF...\n\nEjemplo:\nMSKU1234567  40HC  25.500  MAERSK  BAY 42\nTRLU7654321  20DV  18.200  MAERSK  BAY 15\nCSLO9876543  40DV  22.100  CMA CGM  BAY 42  REEFER\nOOLU9876543  40HC  30.500  COSCO    BAY 38"}
            className="min-h-[180px] bg-[#0F1A36] border-[#1C2E52] text-[#E0E8F5] placeholder:text-[#4A5E80] font-mono text-sm focus:border-[#60A5FA] focus:ring-[#60A5FA]/20 resize-y"
          />
        </CardContent>
      </Card>

      {/* Info hint */}
      <div className="flex items-start gap-2 text-xs text-[#4A5E80] bg-[#0F1A36] border border-[#1C2E52] rounded-md p-3">
        <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-[#7A8EB0]">Como funciona:</span> Al copiar de un PDF, las columnas se separan por multiples espacios. Si una fila tiene un campo adicional (como &quot;REEFER&quot; o &quot;IMCO&quot;) que desalinea el resto, haz clic en la cabecera de esa columna para marcarla como <span className="text-[#FFB020] font-semibold">extra</span>. Se movera al final de cada fila, alineando las columnas principales. Usa &quot;Auto detectar&quot; para que el sistema identifique las columnas que faltan en algunas filas.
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
