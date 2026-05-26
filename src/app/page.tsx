/**
 * Basic Tools - MSaYYeS
 * Copyright (c) 2024-present Manuel Sellés. All rights reserved.
 * Contact: msayyes@gmail.com
 */
'use client'

import { useState, useCallback, useMemo, useRef, useEffect } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import Image from 'next/image'
import {
  Copy, Check, Search, ArrowLeftRight, Container, Eraser, FileText,
  AlertCircle, CheckCircle2, XCircle, ArrowRight, Info, List, Type,
  ChevronDown, ChevronUp, Columns3, Table2, Tag, X, ScanLine,
  Upload, MessageCircle, Palette, Home, Pencil, GitCompare, FileDown,
  Terminal, PackagePlus,
} from 'lucide-react'

// ─── SHARED UTILS ─────────────────────────────
const CONTAINER_REGEX_1 = /\b[A-Z]{4}\d{7}\b/gi
const CONTAINER_REGEX_2 = /\b[A-Z]{4}\s+\d{7}\b/gi
const CONTAINER_REGEX_3 = /\b[A-Z]{4}\d{6}\/\d\b/gi

function extractContainers(text: string): string[] {
  const seen = new Set<string>()
  const unique: string[] = []
  const add = (m: string) => {
    const upper = m.toUpperCase()
    if (!seen.has(upper)) { seen.add(upper); unique.push(upper) }
  }
  const m1 = text.match(CONTAINER_REGEX_1)
  if (m1) for (const m of m1) add(m)
  const m2 = text.match(CONTAINER_REGEX_2)
  if (m2) for (const m of m2) add(m.replace(/\s+/g, ''))
  const m3 = text.match(CONTAINER_REGEX_3)
  if (m3) for (const m of m3) add(m.replace('/', ''))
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

// ─── SHARED COMPONENTS ─────────────────────────
function FormatToggle({ mode, onChange }: { mode: FormatMode; onChange: (m: FormatMode) => void }) {
  return (
    <div className="flex bg-white border border-[#D8DFE8] rounded-md overflow-hidden">
      <button onClick={() => onChange('comma')} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all ${mode === 'comma' ? `bg-[#EBF2FC] text-[#3E7BDE] border-r border-[#D8DFE8]` : 'text-[#6B7A8D] hover:text-[#1A2332]'}`}>
        <Type className="h-3.5 w-3.5" /> Comas
      </button>
      <button onClick={() => onChange('list')} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all ${mode === 'list' ? `bg-[#EBF2FC] text-[#3E7BDE]` : 'text-[#6B7A8D] hover:text-[#1A2332]'}`}>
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

function CopyableStatBox({ containers, label, color, borderColor, formatMode, onClickScroll }: {
  containers: string[]; label: string; color: string; borderColor: string; formatMode: FormatMode; onClickScroll?: () => void
}) {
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
    onClickScroll?.()
  }, [containers, label, formatMode, toast, onClickScroll])
  return (
    <div className={`bg-white border ${borderColor} rounded-lg transition-all duration-200 shadow-sm ${containers.length > 0 ? '' : 'opacity-50'}`}>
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
    <Card className={`bg-white ${borderColor} shadow-sm`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">{icon}<span className={color}>{title}</span><Badge variant="secondary" className={`${bgColor} ${color} ${borderColor} text-xs`}>{containers.length}</Badge></CardTitle>
          <CopyButton containers={containers} formatMode={formatMode} label={title} />
        </div>
      </CardHeader>
      <CardContent>
        {containers.length > 0 ? (
          <div className={`bg-[#F5F7FA] border ${borderColor} rounded-md p-4 font-mono text-sm ${color} break-all leading-relaxed select-all ${formatMode === 'list' ? 'whitespace-pre' : ''}`}>{displayText}</div>
        ) : (
          <div className="flex items-center gap-2 text-[#6B7A8D] text-sm py-3 justify-center"><EmptyIcon className="h-4 w-4" />{emptyMessage}</div>
        )}
      </CardContent>
    </Card>
  )
}

// ═════════════════════════════════════════════════
// EXTRACTOR
// ═════════════════════════════════════════════════
function ContainerExtractor() {
  const [input, setInput] = useState('')
  const [formatMode, setFormatMode] = useState<FormatMode>('comma')
  const [autoCopied, setAutoCopied] = useState(false)
  const resultsRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const containers = useMemo(() => extractContainers(input), [input])
  const { toast } = useToast()

  // Auto-copy when results appear and focus textarea for new paste
  useEffect(() => {
    if (containers.length > 0 && input.trim()) {
      const text = formatContainers(containers, formatMode)
      navigator.clipboard.writeText(text).then(() => {
        setAutoCopied(true)
        toast({ description: `${containers.length} contenedor${containers.length !== 1 ? 'es' : ''} copiado${containers.length !== 1 ? 's' : ''} automaticamente`, duration: 2000 })
        setTimeout(() => setAutoCopied(false), 3000)
      }).catch(() => {})
      // Focus textarea ready for new paste
      setTimeout(() => textareaRef.current?.focus(), 200)
    }
  }, [containers.length, input]) // eslint-disable-line react-hooks/exhaustive-deps

  const scrollToResults = useCallback(() => {
    if (containers.length > 0) setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100)
  }, [containers.length])

  return (
    <div className="space-y-5">
      {input && containers.length > 0 && (
        <div ref={resultsRef} className="animate-fade-in-up">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2"><Container className="h-4 w-4 text-[#6B7A8D]" /><span className="text-sm font-semibold text-[#6B7A8D]">Resultado</span><Badge variant="secondary" className="bg-[#EBF2FC] text-[#3E7BDE] border-[#3E7BDE]/20 text-xs ml-1">{containers.length} contenedor{containers.length !== 1 ? 'es' : ''}</Badge>{autoCopied && <Badge variant="secondary" className="bg-[#2D8A4E]/10 text-[#2D8A4E] border-[#2D8A4E]/20 text-xs"><Check className="h-3 w-3 mr-0.5" />Autocopiado</Badge>}</div>
            <div className="flex items-center gap-2"><FormatToggle mode={formatMode} onChange={setFormatMode} /><CopyButton containers={containers} formatMode={formatMode} label="Contenedores" /></div>
          </div>
          <Card className="bg-white border-[#D8DFE8] shadow-sm"><CardContent className="pt-4"><div className={`bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-4 font-mono text-sm text-[#3E7BDE] break-all leading-relaxed select-all ${formatMode === 'list' ? 'whitespace-pre' : ''}`}>{formatContainers(containers, formatMode)}</div></CardContent></Card>
        </div>
      )}
      {input && containers.length === 0 && (
        <div className="flex items-center gap-2 text-[#6B7A8D] text-sm py-4 justify-center bg-white border border-[#D8DFE8] rounded-lg animate-fade-in-up"><AlertCircle className="h-4 w-4" />No se encontraron numeros de contenedor en el texto</div>
      )}
      <Card className="bg-white border-[#D8DFE8] shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><FileText className="h-4 w-4" />Texto de entrada</CardTitle>
            {input && <Button variant="ghost" size="sm" onClick={() => setInput('')} className="text-[#6B7A8D] hover:text-[#9C2007] hover:bg-transparent h-7 text-xs"><Eraser className="h-3 w-3 mr-1" />Limpiar</Button>}
          </div>
          <CardDescription className="text-xs text-[#6B7A8D]">Pega aqui cualquier texto que contenga numeros de contenedor. Se detectaran automaticamente los patrones de 4 letras seguidas de 7 digitos (ej: MSKU1234567).</CardDescription>
        </CardHeader>
        <CardContent><Textarea ref={textareaRef} value={input} onChange={(e) => setInput(e.target.value)} onBlur={scrollToResults} placeholder="Pega aqui tu texto con numeros de contenedor...  Ejemplo: Los contenedores MSKU1234567, TRLU7654321 y CSLO9876543 estan listos para embarque." className="min-h-[180px] bg-[#F5F7FA] border-[#D8DFE8] text-[#1A2332] placeholder:text-[#9AA8B8] font-mono text-sm focus:border-[#3E7BDE] focus:ring-[#3E7BDE]/20 resize-y" /></CardContent>
      </Card>
      <div className="flex items-start gap-2 text-xs text-[#6B7A8D] bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-3"><Info className="h-4 w-4 flex-shrink-0 mt-0.5" /><div><span className="font-semibold text-[#1A2332]">Formato ISO 6346:</span> Los numeros de contenedor siguen el patron de 4 letras (codigo del propietario + categoria) seguidas de 7 digitos (6 de serie + 1 digito de control). Ejemplo: <span className="font-mono text-[#3E7BDE]">MSKU1234567</span></div></div>
    </div>
  )
}

// ═════════════════════════════════════════════════
// COMPARATOR
// ═════════════════════════════════════════════════
function ContainerComparator() {
  const [listA, setListA] = useState('')
  const [listB, setListB] = useState('')
  const [formatMode, setFormatMode] = useState<FormatMode>('comma')
  const resultsRef = useRef<HTMLDivElement>(null)
  const refA = useRef<HTMLTextAreaElement>(null)
  const refB = useRef<HTMLTextAreaElement>(null)
  const containersA = useMemo(() => extractContainers(listA), [listA])
  const containersB = useMemo(() => extractContainers(listB), [listB])
  const setA = useMemo(() => new Set(containersA), [containersA])
  const setB = useMemo(() => new Set(containersB), [containersB])
  const matches = useMemo(() => containersA.filter(c => setB.has(c)), [containersA, setB])
  const onlyInA = useMemo(() => containersA.filter(c => !setB.has(c)), [containersA, setB])
  const onlyInB = useMemo(() => containersB.filter(c => !setA.has(c)), [containersB, setA])
  const hasComparison = listA.trim() !== '' && listB.trim() !== ''
  const scrollToListB = useCallback(() => { if (listA.trim() !== '') setTimeout(() => refB.current?.focus(), 300) }, [listA])
  const scrollToResults = useCallback(() => { if (listB.trim() !== '' && listA.trim() !== '') setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100) }, [listA, listB])
  const diffRef = useRef<HTMLDivElement>(null)
  const scrollToDiffs = useCallback(() => { diffRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, [])

  return (
    <div className="space-y-5">
      {hasComparison && (
        <div ref={resultsRef} className="space-y-4 animate-fade-in-up">
          <div className="flex items-center justify-between"><span className="text-sm font-semibold text-[#6B7A8D]">Formato de copia</span><FormatToggle mode={formatMode} onChange={setFormatMode} /></div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <CopyableStatBox containers={containersA} label="Lista A" color="text-[#3E7BDE]" borderColor="border-[#D8DFE8]" formatMode={formatMode} />
            <CopyableStatBox containers={containersB} label="Lista B" color="text-[#5B9AE8]" borderColor="border-[#D8DFE8]" formatMode={formatMode} />
            <CopyableStatBox containers={matches} label="Coincidencias" color="text-[#2D8A4E]" borderColor="border-[#2D8A4E]/20" formatMode={formatMode} />
            <CopyableStatBox containers={[...onlyInA, ...onlyInB]} label="Diferencias" color="text-[#9C2007]" borderColor="border-[#9C2007]/20" formatMode={formatMode} onClickScroll={scrollToDiffs} />
          </div>
          <ResultBox containers={matches} title="Coincidencias" icon={<CheckCircle2 className="h-4 w-4 text-[#2D8A4E]" />} color="text-[#2D8A4E]" borderColor="border-[#2D8A4E]/20" bgColor="bg-[#2D8A4E]/10" emptyMessage="No hay coincidencias entre las dos listas" emptyIcon={XCircle} formatMode={formatMode} />
          <div ref={diffRef}>
            <ResultBox containers={onlyInA} title="Solo en Lista A" icon={<ArrowRight className="h-4 w-4 text-[#3E7BDE]" />} color="text-[#3E7BDE]" borderColor="border-[#3E7BDE]/20" bgColor="bg-[#3E7BDE]/10" emptyMessage="Todos los contenedores de A estan en B" emptyIcon={CheckCircle2} formatMode={formatMode} />
          </div>
          <ResultBox containers={onlyInB} title="Solo en Lista B" icon={<ArrowRight className="h-4 w-4 text-[#5B9AE8] rotate-180" />} color="text-[#5B9AE8]" borderColor="border-[#5B9AE8]/20" bgColor="bg-[#5B9AE8]/10" emptyMessage="Todos los contenedores de B estan en A" emptyIcon={CheckCircle2} formatMode={formatMode} />
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-white border-[#D8DFE8] shadow-sm">
          <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><span className="w-5 h-5 rounded bg-[#3E7BDE]/10 text-[#3E7BDE] text-xs font-bold flex items-center justify-center">A</span>Lista A</CardTitle></CardHeader>
          <CardContent><Textarea ref={refA} value={listA} onChange={(e) => setListA(e.target.value)} onBlur={scrollToListB} placeholder="Pega la primera lista de contenedores..." className="min-h-[160px] bg-[#F5F7FA] border-[#D8DFE8] text-[#1A2332] placeholder:text-[#9AA8B8] font-mono text-sm focus:border-[#3E7BDE] focus:ring-[#3E7BDE]/20 resize-y" /></CardContent>
        </Card>
        <Card className="bg-white border-[#D8DFE8] shadow-sm">
          <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><span className="w-5 h-5 rounded bg-[#5B9AE8]/10 text-[#5B9AE8] text-xs font-bold flex items-center justify-center">B</span>Lista B</CardTitle></CardHeader>
          <CardContent><Textarea ref={refB} value={listB} onChange={(e) => setListB(e.target.value)} onBlur={scrollToResults} placeholder="Pega la segunda lista de contenedores..." className="min-h-[160px] bg-[#F5F7FA] border-[#D8DFE8] text-[#1A2332] placeholder:text-[#9AA8B8] font-mono text-sm focus:border-[#3E7BDE] focus:ring-[#3E7BDE]/20 resize-y" /></CardContent>
        </Card>
      </div>
      {hasComparison && <div className="flex justify-end"><Button variant="ghost" size="sm" onClick={() => { setListA(''); setListB('') }} className="text-[#6B7A8D] hover:text-[#9C2007] hover:bg-transparent text-xs"><Eraser className="h-3 w-3 mr-1" />Limpiar ambas listas</Button></div>}
      <div className="flex items-start gap-2 text-xs text-[#6B7A8D] bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-3"><Info className="h-4 w-4 flex-shrink-0 mt-0.5" /><div>Haz clic en los cuadros de totales para copiar y ver el listado ordenado. Haz clic en Diferencias para ir a los resultados.</div></div>
    </div>
  )
}

// ═════════════════════════════════════════════════
// PDF COLUMN SEPARATOR (Tablas)
// ═════════════════════════════════════════════════
const TOKEN_MATCHERS: { type: string; label: string; test: (v: string) => string | null }[] = [
  { type: 'container', label: 'CONTAINER', test: (v) => /^[A-Z]{4}\d{7}$/i.test(v) ? v.toUpperCase() : null },
  { type: 'position', label: 'POSITION', test: (v) => { if (/^\d{5}$/.test(v)) return '0' + v; if (/^\d{6}$/.test(v)) return v; return null } },
  { type: 'position2', label: 'POS.2', test: (v) => { if (/^\d{5}$/.test(v)) return '0' + v; if (/^\d{6}$/.test(v)) return v; return null } },
  { type: 'weight', label: 'WEIGHT', test: (v) => /^\d{1,2}([.,]\d{1,2})?$/.test(v) && parseFloat(v.replace(',', '.')) <= 99 ? v : null },
  { type: 'pod', label: 'POD', test: (v) => (/^[A-Z]{2}[A-Z0-9]{3}$/i.test(v) && v.length === 5) ? v.toUpperCase() : null },
  { type: 'pod2', label: 'POD.2', test: (v) => (/^[A-Z]{2}[A-Z0-9]{3}$/i.test(v) && v.length === 5) ? v.toUpperCase() : null },
  { type: 'sztp', label: 'SZTP', test: (v) => (/^[24]\d[A-Z0-9]{2}$/i.test(v) && v.length === 4) ? v.toUpperCase() : null },
]

const HEADER_PATTERNS: [RegExp, string][] = [
  [/CONTAINER|CNTR|CTN|EQUIPMENT/i, 'container'],
  [/POSITION|POS[^O]|BAY|ROW|SLOT|FROM/i, 'position'],
  [/TO/i, 'position2'],
  [/POD|DEST|DISCHARGE|FPOD|FDEST/i, 'pod'],
  [/POL|LOADING|ORIGIN|POD2|FDEST2/i, 'pod2'],
  [/TYPE|SIZE|SZTP|TIPO/i, 'sztp'],
  [/WEIGHT|WGT|WT|KGS|PESO/i, 'weight'],
]

interface ParsedColumn { name: string; type: string; isExtra: boolean; presence: number }
interface ParseResult { columns: ParsedColumn[]; dataRows: string[][]; hasHeader: boolean; headerLine: string }

function isHeaderLine(line: string): boolean {
  const tokens = line.split(/\s+/).filter(t => t.trim())
  if (tokens.length < 2) return false
  let matchCount = 0
  for (const t of tokens) { for (const [pat] of HEADER_PATTERNS) { if (pat.test(t)) { matchCount++; break } } }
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
        for (const [pat, tp] of HEADER_PATTERNS) { if (pat.test(t)) { type = tp; break } }
        return { name: t.toUpperCase(), type, isExtra: !['container', 'position', 'weight', 'pod', 'pod2', 'sztp'].includes(type), presence: 0 }
      })
      return { columns: cols, dataRows: [], hasHeader, headerLine }
    }
    return { columns: [], dataRows: [], hasHeader: false, headerLine: '' }
  }
  const FIXED_TYPES = ['container', 'position', 'position2', 'sztp', 'weight', 'pod', 'pod2']
  const FIXED_LABELS: Record<string, string> = {
    container: 'CONTAINER', position: 'POSITION', position2: 'POS.2',
    sztp: 'SZTP', weight: 'WEIGHT', pod: 'POD', pod2: 'POD.2',
  }
  const foundTypes = new Set<string>()
  const parsedRows: { [type: string]: string; otros: string }[] = []
  for (const line of dataLines) {
    const tokens = line.split(/\s+/).filter(t => t.trim() !== '')
    const row: { [type: string]: string; otros: string } = { otros: '' }
    let positionCount = 0
    let podCount = 0
    for (const token of tokens) {
      let matched = false
      for (const matcher of TOKEN_MATCHERS) {
        if (matcher.type === 'position2' && positionCount === 0) continue
        if (matcher.type === 'position' && positionCount >= 1) continue
        if (matcher.type === 'pod2' && podCount === 0) continue
        if (matcher.type === 'pod' && podCount >= 1) continue
        const result = matcher.test(token)
        if (result !== null) {
          if (row[matcher.type] && row[matcher.type] !== '') {
            row.otros = row.otros ? row.otros + ' ' + token : token
            foundTypes.add('otros')
            matched = true
            break
          }
          if (matcher.type === 'position' || matcher.type === 'position2') positionCount++
          if (matcher.type === 'pod' || matcher.type === 'pod2') podCount++
          row[matcher.type] = result
          foundTypes.add(matcher.type)
          matched = true
          break
        }
      }
      if (!matched) { row.otros = row.otros ? row.otros + ' ' + token : token; foundTypes.add('otros') }
    }
    parsedRows.push(row)
  }
  const activeTypes = FIXED_TYPES.filter(t => foundTypes.has(t))
  if (foundTypes.has('otros')) activeTypes.push('otros')
  const columns: ParsedColumn[] = activeTypes.map(type => ({ name: FIXED_LABELS[type] || 'OTROS', type, isExtra: type === 'otros', presence: 0 }))
  const dataRows: string[][] = parsedRows.map(row => activeTypes.map(type => row[type] || ''))
  for (let c = 0; c < columns.length; c++) {
    const present = dataRows.filter(r => r[c] && r[c].trim() !== '').length
    columns[c].presence = Math.round((present / dataRows.length) * 100)
  }
  return { columns, dataRows, hasHeader, headerLine }
}

// Color maps
const COL_TW: Record<string, { text: string; bg: string; border: string }> = {
  container: { text: 'text-[#3E7BDE]', bg: 'bg-[#EBF2FC]', border: 'border-[#3E7BDE]/30' },
  position: { text: 'text-[#7C3AED]', bg: 'bg-[#7C3AED]/10', border: 'border-[#7C3AED]/30' },
  position2: { text: 'text-[#9333EA]', bg: 'bg-[#9333EA]/10', border: 'border-[#9333EA]/30' },
  weight: { text: 'text-[#EA580C]', bg: 'bg-[#EA580C]/10', border: 'border-[#EA580C]/30' },
  pod: { text: 'text-[#059669]', bg: 'bg-[#059669]/10', border: 'border-[#059669]/30' },
  pod2: { text: 'text-[#0891B2]', bg: 'bg-[#0891B2]/10', border: 'border-[#0891B2]/30' },
  sztp: { text: 'text-[#D97706]', bg: 'bg-[#D97706]/10', border: 'border-[#D97706]/30' },
  otros: { text: 'text-[#9C2007]', bg: 'bg-[#9C2007]/10', border: 'border-[#9C2007]/30' },
}

const COL_HEX: Record<string, { text: string; bg: string }> = {
  container: { text: '#3E7BDE', bg: '#EBF2FC' },
  position: { text: '#7C3AED', bg: '#F3EFFA' },
  position2: { text: '#9333EA', bg: '#F5EFFA' },
  weight: { text: '#EA580C', bg: '#FEF3EE' },
  pod: { text: '#059669', bg: '#ECFDF5' },
  pod2: { text: '#0891B2', bg: '#ECFEFF' },
  sztp: { text: '#D97706', bg: '#FFFBEB' },
  otros: { text: '#9C2007', bg: '#FDF0ED' },
}

function PdfColumnSeparator() {
  const [input, setInput] = useState('')
  const [outputSep, setOutputSep] = useState<'tab' | 'comma' | 'pipe'>('tab')
  const [expandedCol, setExpandedCol] = useState<number | null>(null)
  const [colNames, setColNames] = useState<Record<number, string>>({})
  const [otrosSplit, setOtrosSplit] = useState(0)
  const [hiddenCols, setHiddenCols] = useState<Set<number>>(new Set())
  const [hiddenRows, setHiddenRows] = useState<Set<number>>(new Set())
  const [colColors, setColColors] = useState<Record<number, { text: string; bg: string }>>({})
  const resultsRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  const { columns, dataRows, hasHeader, headerLine } = useMemo(() => pdfSmartParse(input), [input])
  const hasData = input.trim() !== '' && dataRows.length > 0

  useEffect(() => { setColNames({}); setOtrosSplit(0); setHiddenCols(new Set()); setHiddenRows(new Set()); setColColors({}) }, [input]) // eslint-disable-line react-hooks/set-state-in-effect

  const toggleCol = useCallback((i: number) => setHiddenCols(s => { const n = new Set(s); if (n.has(i)) { n.delete(i) } else { n.add(i) }; return n }), [])
  const toggleRow = useCallback((i: number) => setHiddenRows(s => { const n = new Set(s); if (n.has(i)) { n.delete(i) } else { n.add(i) }; return n }), [])
  const resetHidden = useCallback(() => { setHiddenCols(new Set()); setHiddenRows(new Set()) }, [])

  const scrollToResults = useCallback(() => {
    if (hasData) setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100)
  }, [hasData])

  const otrosIdx = columns.findIndex(c => c.isExtra)
  const otrosMaxWords = useMemo(() => {
    if (otrosIdx < 0) return 0
    return Math.max(0, ...dataRows.map(r => (r[otrosIdx] || '').split(/\s+/).filter(t => t.trim()).length))
  }, [dataRows, otrosIdx])

  const { displayColumns, displayRows } = useMemo(() => {
    if (otrosSplit <= 0 || otrosIdx < 0) return { displayColumns: columns, displayRows: dataRows }
    const otrosCol = columns[otrosIdx]
    const newCols = columns.flatMap((c, i) => i !== otrosIdx ? [c] : Array.from({ length: otrosSplit }, (_, s) => ({
      name: `${otrosCol.name}.${s + 1}`, type: 'otros', isExtra: true, presence: 0
    })))
    const newRows = dataRows.map(row => {
      const tokens = (row[otrosIdx] || '').split(/\s+/).filter(t => t.trim())
      return columns.flatMap((_, i) => i !== otrosIdx ? [row[i] || ''] : Array.from({ length: otrosSplit }, (_, s) =>
        s < otrosSplit - 1 ? (tokens[s] || '') : tokens.slice(s).join(' ')
      ))
    })
    return { displayColumns: newCols, displayRows: newRows }
  }, [columns, dataRows, otrosSplit, otrosIdx])

  const visibleColumns = useMemo(() => displayColumns.filter((_, i) => !hiddenCols.has(i)), [displayColumns, hiddenCols])
  const visibleColIndices = useMemo(() => displayColumns.map((_, i) => i).filter(i => !hiddenCols.has(i)), [displayColumns, hiddenCols])
  const visibleRows = useMemo(() => displayRows.filter((_, i) => !hiddenRows.has(i)), [displayRows, hiddenRows])

  const getColName = useCallback((idx: number, fallback: string) => colNames[idx] ?? fallback, [colNames])
  const getHexColor = useCallback((idx: number, type: string) => {
    const custom = colColors[idx]
    return custom ? { text: custom.text, bg: '#FFFFFF' } : (COL_HEX[type] || COL_HEX.otros)
  }, [colColors])

  const colWidths = useMemo(() =>
    displayColumns.map((c, i) => Math.max(getColName(i, c.name).length, ...displayRows.map(r => (r[i] || '').length))),
    [displayColumns, displayRows, colNames, getColName]
  )

  const outputText = useMemo(() => {
    if (visibleRows.length === 0) return ''
    const sepChar = outputSep === 'tab' ? '\t' : outputSep === 'comma' ? ',' : ' | '
    return [visibleColumns.map((c, vi) => getColName(visibleColIndices[vi], c.name)).join(sepChar),
      ...visibleRows.map(r => visibleColIndices.map(i => r[i] || '').join(sepChar))
    ].join('\n')
  }, [visibleColumns, visibleRows, visibleColIndices, outputSep, getColName])

  const handleCopyPlain = useCallback(async () => {
    if (!outputText) return
    try { await navigator.clipboard.writeText(outputText); toast({ description: 'Resultado copiado', duration: 2000 }) }
    catch { toast({ description: 'Error al copiar', variant: 'destructive', duration: 2000 }) }
  }, [outputText, toast])

  const handleCopyWithColors = useCallback(async () => {
    if (visibleRows.length === 0 || visibleColumns.length === 0) return
    try {
      const headerCells = visibleColumns.map((c, vi) => {
        const idx = visibleColIndices[vi]
        const hex = getHexColor(idx, c.type)
        const w = Math.max(7.2 * colWidths[idx] + 20, 50)
        return `<th style="background-color:#FFFFFF;color:${hex.text};font-weight:bold;padding:5px 10px;border:1px solid #D8DFE8;font-family:monospace;font-size:9pt;min-width:${w.toFixed(0)}px;white-space:nowrap;">${getColName(idx, c.name)}</th>`
      }).join('')
      const dataCells = visibleRows.map(row =>
        '<tr>' + visibleColIndices.map(i => {
          const c = displayColumns[i]
          const hex = getHexColor(i, c.type)
          const val = row[i] || ''
          const w = Math.max(7.2 * colWidths[i] + 20, 50)
          return `<td style="background-color:#FFFFFF;color:${hex.text};font-weight:bold;padding:4px 10px;border:1px solid #D8DFE8;font-family:monospace;font-size:9pt;mso-number-format:'\\@';min-width:${w.toFixed(0)}px;white-space:nowrap;">${val}</td>`
        }).join('') + '</tr>'
      ).join('')
      const htmlTable = `<table>${headerCells}${dataCells}</table>`
      const sepChar = outputSep === 'tab' ? '\t' : outputSep === 'comma' ? ',' : ' | '
      const plainText = [visibleColumns.map((c, vi) => getColName(visibleColIndices[vi], c.name)).join(sepChar),
        ...visibleRows.map(r => visibleColIndices.map(i => r[i] || '').join(sepChar))
      ].join('\n')
      const blob = new Blob([htmlTable], { type: 'text/html' })
      const textBlob = new Blob([plainText], { type: 'text/plain' })
      await navigator.clipboard.write([new ClipboardItem({ 'text/html': blob, 'text/plain': textBlob })])
      toast({ description: 'Copiado con colores (pega en Excel/Sheets)', duration: 2000 })
    } catch {
      try { await navigator.clipboard.writeText(outputText); toast({ description: 'Copiado sin colores', duration: 3000 }) }
      catch { toast({ description: 'Error al copiar', variant: 'destructive', duration: 2000 }) }
    }
  }, [visibleColumns, visibleRows, visibleColIndices, displayColumns, colWidths, outputSep, outputText, toast, getHexColor, getColName])

  const hasHidden = hiddenCols.size > 0 || hiddenRows.size > 0
  const mainCols = columns.filter(c => !c.isExtra)
  const extraCols = columns.filter(c => c.isExtra)

  return (
    <div className="space-y-5">
      {hasData && (
        <div ref={resultsRef} className="space-y-4 animate-fade-in-up">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {hasHeader ? <Badge variant="secondary" className="bg-[#059669]/10 text-[#059669] border-[#059669]/20 text-xs">Cabecera detectada</Badge> : <Badge variant="secondary" className="bg-[#6B7A8D]/10 text-[#6B7A8D] border-[#6B7A8D]/20 text-xs">Sin cabecera</Badge>}
              {headerLine && <span className="text-xs text-[#6B7A8D] font-mono truncate max-w-xs">{headerLine}</span>}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-[#6B7A8D]">Salida:</span>
              <div className="flex bg-white border border-[#D8DFE8] rounded-md overflow-hidden">
                {([['tab', 'TAB'], ['comma', 'CSV'], ['pipe', 'TXT']] as const).map(([val, label]) => (
                  <button key={val} onClick={() => setOutputSep(val)} className={`px-3 py-1.5 text-xs font-semibold transition-all ${outputSep === val ? 'bg-[#EBF2FC] text-[#3E7BDE]' : 'text-[#6B7A8D] hover:text-[#1A2332]'}`}>{label}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white border border-[#D8DFE8] rounded-lg p-3 text-center shadow-sm"><div className="text-2xl font-bold font-mono text-[#3E7BDE]">{dataRows.length}</div><div className="text-xs text-[#6B7A8D] mt-1">Filas</div></div>
            <div className="bg-white border border-[#D8DFE8] rounded-lg p-3 text-center shadow-sm"><div className="text-2xl font-bold font-mono text-[#059669]">{mainCols.length}</div><div className="text-xs text-[#6B7A8D] mt-1">Col. principales</div></div>
            <div className="bg-white border border-[#9C2007]/20 rounded-lg p-3 text-center shadow-sm"><div className="text-2xl font-bold font-mono text-[#9C2007]">{extraCols.length}</div><div className="text-xs text-[#6B7A8D] mt-1">OTROS</div></div>
          </div>

          {otrosIdx >= 0 && otrosMaxWords > 1 && (
            <Card className="bg-white border-[#9C2007]/20 shadow-sm">
              <CardContent className="py-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2"><Type className="h-4 w-4 text-[#9C2007]" /><span className="text-sm font-semibold text-[#9C2007]">Separar OTROS por espacios:</span></div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => setOtrosSplit(Math.max(0, otrosSplit - 1))} className="w-7 h-7 rounded border border-[#D8DFE8] bg-white text-[#6B7A8D] hover:border-[#3E7BDE] hover:text-[#3E7BDE] flex items-center justify-center text-sm font-bold transition-all">-</button>
                      <span className="w-8 text-center text-sm font-bold font-mono text-[#1A2332]">{otrosSplit}</span>
                      <button onClick={() => setOtrosSplit(Math.min(otrosMaxWords, otrosSplit + 1))} className="w-7 h-7 rounded border border-[#D8DFE8] bg-white text-[#6B7A8D] hover:border-[#3E7BDE] hover:text-[#3E7BDE] flex items-center justify-center text-sm font-bold transition-all">+</button>
                      {otrosSplit > 0 && <Button variant="ghost" size="sm" onClick={() => setOtrosSplit(0)} className="text-[#6B7A8D] hover:text-[#9C2007] hover:bg-transparent h-7 text-xs ml-1">Reset</Button>}
                    </div>
                  </div>
                  <span className="text-xs text-[#6B7A8D]">{otrosMaxWords} palabras max — los sobrantes van a la ultima columna</span>
                </div>
              </CardContent>
            </Card>
          )}

          {columns.length > 0 && (
            <Card className="bg-white border-[#D8DFE8] shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><Tag className="h-4 w-4" />Columnas detectadas</CardTitle>
                <CardDescription className="text-xs text-[#6B7A8D]">Cada palabra se clasifica por su formato. Lo que no coincida va a OTROS al final. Haz clic para opciones.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {columns.map((col, i) => {
                    const isExpanded = expandedCol === i
                    const custom = colColors[i]
                    const textColor = custom ? custom.text : (COL_HEX[col.type] || COL_HEX.otros).text
                    return (
                      <div key={i} className="flex flex-col">
                        <button onClick={() => setExpandedCol(isExpanded ? null : i)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold transition-all hover:opacity-80 bg-white" style={{ backgroundColor: '#FFFFFF', color: textColor, borderColor: textColor + '4D' }}>
                          <span>{col.name}</span>
                          <span className="text-[9px] font-normal opacity-60">{col.presence}%</span>
                          {col.isExtra && <span className="text-[9px] font-bold ml-0.5">EXTRA</span>}
                        </button>
                        {isExpanded && (
                          <div className="mt-1 bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-2 min-w-44 animate-fade-in-up">
                            <div className="text-[10px] text-[#6B7A8D] mb-1">Tipo: <span style={{ color: textColor }}>{col.type}</span></div>
                            <div className="text-[10px] text-[#6B7A8D] mb-1">Presencia: {col.presence}% ({dataRows.filter(r => r[i] && r[i].trim()).length}/{dataRows.length})</div>
                            <div className="flex items-center gap-1.5 my-1.5">
                              <Palette className="h-3 w-3 text-[#6B7A8D]" />
                              <span className="text-[10px] text-[#6B7A8D]">Color fuente:</span>
                              <input type="color" value={textColor} onChange={e => { const c = e.target.value; setColColors(prev => ({ ...prev, [i]: { text: c, bg: '#FFFFFF' } })) }} className="w-6 h-5 rounded border border-[#D8DFE8] cursor-pointer" />
                              {custom && <button onClick={() => setColColors(prev => { const n = { ...prev }; delete n[i]; return n })} className="text-[10px] text-[#9C2007] hover:underline ml-1">Reset</button>}
                            </div>
                            <div className="text-[10px] text-[#1A2332] font-mono leading-relaxed max-h-20 overflow-y-auto">
                              {dataRows.filter(r => r[i] && r[i].trim()).slice(0, 8).map((r, ri) => <div key={ri}>{r[i]}</div>)}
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
            <Card className="bg-white border-[#D8DFE8] shadow-sm">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><Table2 className="h-4 w-4" />Vista previa</CardTitle>
                    <CardDescription className="text-xs text-[#6B7A8D]">Haz clic en la cabecera para cambiar el nombre. Usa X para ocultar columnas o filas.</CardDescription>
                  </div>
                  {hasHidden && <Button variant="ghost" size="sm" onClick={resetHidden} className="text-[#6B7A8D] hover:text-[#3E7BDE] hover:bg-transparent h-7 text-xs"><Eraser className="h-3 w-3 mr-1" />Restaurar ocultos ({hiddenCols.size}C/{hiddenRows.size}F)</Button>}
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto max-h-72">
                  <table className="w-full border-collapse text-xs font-mono">
                    <thead>
                      <tr>
                        <th className="bg-[#F5F7FA] border border-[#D8DFE8] p-1.5 text-[#6B7A8D] text-center w-8">#</th>
                        {displayColumns.map((col, i) => {
                          if (hiddenCols.has(i)) return null
                          const hex = getHexColor(i, col.type)
                          return (
                            <th key={i} className="border p-1.5 text-center relative group/th bg-white font-bold" style={{ backgroundColor: '#FFFFFF', color: hex.text, borderColor: '#D8DFE8' }}>
                              <div className="flex items-center justify-center gap-0.5">
                                <input type="text" value={getColName(i, col.name)} onChange={e => setColNames(s => ({ ...s, [i]: e.target.value }))} className="w-full bg-transparent text-center font-bold text-[10px] outline-none border-b border-transparent hover:border-[#3E7BDE]/40 focus:border-[#3E7BDE] transition-colors" style={{ color: 'inherit' }} />
                                <button onClick={() => toggleCol(i)} className="opacity-0 group-hover/th:opacity-100 transition-opacity ml-0.5 hover:text-[#9C2007] flex-shrink-0" title="Ocultar columna" style={{ color: 'inherit' }}><X className="h-2.5 w-2.5" /></button>
                              </div>
                              <div className="text-[9px] font-normal opacity-60 mt-0.5">{col.type}</div>
                            </th>
                          )
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {displayRows.slice(0, 50).map((row, ri) => hiddenRows.has(ri) ? null : (
                        <tr key={ri} className="hover:bg-[#F5F7FA]/50 group/row">
                          <td className="bg-[#F5F7FA] border border-[#D8DFE8] p-1 text-[#6B7A8D] text-center relative">
                            <span>{ri + 1}</span>
                            <button onClick={() => toggleRow(ri)} className="opacity-0 group-hover/row:opacity-100 transition-opacity absolute -right-0.5 top-0.5 text-[#6B7A8D] hover:text-[#9C2007]" title="Ocultar fila"><X className="h-2.5 w-2.5" /></button>
                          </td>
                          {displayColumns.map((col, ci) => {
                            if (hiddenCols.has(ci)) return null
                            const hex = getHexColor(ci, col.type)
                            const hasVal = row[ci] && row[ci].trim()
                            return <td key={ci} className="border p-1.5 bg-white font-bold" style={{ backgroundColor: '#FFFFFF', color: hasVal ? hex.text : '#C4CDD8', borderColor: '#D8DFE8' }}>{row[ci] || ''}</td>
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {dataRows.length > 50 && <div className="text-center text-xs text-[#6B7A8D] py-2">Mostrando 50 de {dataRows.length} filas</div>}
                </div>
              </CardContent>
            </Card>
          )}

          {columns.length > 0 && dataRows.length > 0 && (
            <Card className="bg-white border-[#D8DFE8] shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><FileText className="h-4 w-4" />Resultado</CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={handleCopyWithColors} disabled={!outputText} className="border-[#3E7BDE]/30 hover:border-[#3E7BDE] hover:text-[#3E7BDE] text-[#3E7BDE] bg-[#EBF2FC]/50 transition-all duration-200 text-xs h-7"><Copy className="h-3 w-3 mr-1" /> Con colores</Button>
                    <Button variant="outline" size="sm" onClick={handleCopyPlain} disabled={!outputText} className="border-[#D8DFE8] hover:border-[#3E7BDE] hover:text-[#3E7BDE] text-[#6B7A8D] bg-white transition-all duration-200 text-xs h-7"><Copy className="h-3 w-3 mr-1" /> Sin colores</Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-4 font-mono text-sm text-[#3E7BDE] whitespace-pre select-all max-h-64 overflow-auto leading-relaxed">{outputText}</div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {input.trim() !== '' && dataRows.length === 0 && columns.length === 0 && (
        <div className="flex items-center gap-2 text-[#6B7A8D] text-sm py-4 justify-center bg-white border border-[#D8DFE8] rounded-lg animate-fade-in-up"><AlertCircle className="h-4 w-4" />No se detectaron datos en el texto</div>
      )}

      <Card className="bg-white border-[#D8DFE8] shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><FileText className="h-4 w-4" />Texto del PDF</CardTitle>
            {input && <Button variant="ghost" size="sm" onClick={() => setInput('')} className="text-[#6B7A8D] hover:text-[#9C2007] hover:bg-transparent h-7 text-xs"><Eraser className="h-3 w-3 mr-1" />Limpiar</Button>}
          </div>
          <CardDescription className="text-xs text-[#6B7A8D]">Pega aqui el texto copiado del PDF. Se buscaran contenedores, posiciones (5-6 digitos, se rellena con 0), pesos (1-2 decimales), puertos (5 chars) y SZTP (4 chars). Todo lo demas va a OTROS.</CardDescription>
        </CardHeader>
        <CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} onBlur={scrollToResults} placeholder={"Pega aqui el texto copiado del PDF...\n\nEjemplo:\nCONTAINER  POSITION  POD    POL    SZTP  WEIGHT\nMSKU1234567  42030  ESGVA  ESVLC  45R1  25.5\nTRLU7654321  150604  ESBCN  ESVLC  22G1  18.2  RF -18\nCSLO9876543  42030  ESGVA  ESVLC  40HC  22.1  H  IMCO"} className="min-h-[180px] bg-[#F5F7FA] border-[#D8DFE8] text-[#1A2332] placeholder:text-[#9AA8B8] font-mono text-sm focus:border-[#3E7BDE] focus:ring-[#3E7BDE]/20 resize-y" /></CardContent>
      </Card>
      <div className="flex items-start gap-2 text-xs text-[#6B7A8D] bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-3"><Info className="h-4 w-4 flex-shrink-0 mt-0.5" /><div><span className="font-semibold text-[#1A2332]">Como funciona:</span> Busca cada palabra por su formato: <span className="text-[#3E7BDE]">Contenedor</span> (4L+7D, tambien detecta &quot;MSKU 1234567&quot; y &quot;MSKU123456/7&quot;), <span className="text-[#7C3AED]">Posicion</span> (5-6 digitos, si tiene 5 se anade un 0), <span className="text-[#EA580C]">Peso</span> (0-99 con 1-2 decimales), <span className="text-[#059669]">Puerto</span> (5 chars UN/LOCODE), <span className="text-[#D97706]">SZTP</span> (4 chars). Si hay un segundo campo de 5 letras va a POD.2. <span className="text-[#9C2007] font-semibold">Todo lo demas va a OTROS. Puedes separar OTROS por espacios (sin perder datos), editar cabeceras, cambiar color de fuente y ocultar columnas/filas en la vista previa.</span></div></div>
    </div>
  )
}

// ═════════════════════════════════════════════════
// OCR
// ═════════════════════════════════════════════════
function OcrReader() {
  const [image, setImage] = useState<string | null>(null)
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const resultsRef = useRef<HTMLDivElement>(null)
  const dropRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const processImage = useCallback(async (img: string) => {
    setImage(img); setLoading(true); setError(null); setText('')
    try {
      const res = await fetch('/api/ocr', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image: img }) })
      if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error || 'Error al procesar la imagen') }
      const data = await res.json()
      setText(data.text || '')
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100)
    } catch (e: any) {
      const errMsg = e.message || 'Error al procesar la imagen'
      setError(errMsg)
      toast({ description: errMsg, variant: 'destructive', duration: 4000 })
    } finally { setLoading(false) }
  }, [toast])

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const items = e.clipboardData.items
    for (let i = 0; i < items.length; i++) { const item = items[i]; if (item.type.startsWith('image/')) { e.preventDefault(); const f = item.getAsFile(); if (!f) continue; const r = new FileReader(); r.onload = e => processImage(e.target?.result as string); r.readAsDataURL(f); return } }
  }, [processImage])

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f || !f.type.startsWith('image/')) { setError('Por favor selecciona un archivo de imagen'); return }
    const r = new FileReader(); r.onload = e => processImage(e.target?.result as string); r.readAsDataURL(f)
  }, [processImage])

  const handleDrop = useCallback((e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); const f = e.dataTransfer.files?.[0]; if (!f || !f.type.startsWith('image/')) return; const r = new FileReader(); r.onload = e => processImage(e.target?.result as string); r.readAsDataURL(f) }, [processImage])
  const handleDragOver = useCallback((e: React.DragEvent) => { e.preventDefault(); e.stopPropagation() }, [])

  const handleCopyText = useCallback(async () => {
    if (!text) return
    try { await navigator.clipboard.writeText(text); setCopied(true); toast({ description: 'Texto copiado al portapapeles', duration: 2000 }); setTimeout(() => setCopied(false), 2000) }
    catch { toast({ description: 'Error al copiar', variant: 'destructive', duration: 2000 }) }
  }, [text, toast])

  const handleClear = useCallback(() => { setImage(null); setText(''); setError(null); if (fileInputRef.current) fileInputRef.current.value = '' }, [])

  return (
    <div className="space-y-5">
      {text && (
        <div ref={resultsRef} className="space-y-4 animate-fade-in-up">
          <Card className="bg-white border-[#D8DFE8] shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><FileText className="h-4 w-4" />Texto extraido</CardTitle>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={handleCopyText} className="border-[#3E7BDE]/30 hover:border-[#3E7BDE] hover:text-[#3E7BDE] text-[#3E7BDE] bg-[#EBF2FC]/50 transition-all duration-200 text-xs h-7">{copied ? <Check className="h-3 w-3 mr-1" /> : <Copy className="h-3 w-3 mr-1" />}{copied ? 'Copiado' : 'Copiar texto'}</Button>
                  <Button variant="ghost" size="sm" onClick={handleClear} className="text-[#6B7A8D] hover:text-[#9C2007] hover:bg-transparent h-7 text-xs"><Eraser className="h-3 w-3 mr-1" />Limpiar</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent><div className="bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-4 font-mono text-sm text-[#1A2332] whitespace-pre-wrap select-all max-h-96 overflow-auto leading-relaxed">{text}</div></CardContent>
          </Card>
        </div>
      )}
      <Card className="bg-white border-[#D8DFE8] shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><ScanLine className="h-4 w-4" />Imagen</CardTitle>
            {image && <Button variant="ghost" size="sm" onClick={handleClear} className="text-[#6B7A8D] hover:text-[#9C2007] hover:bg-transparent h-7 text-xs"><Eraser className="h-3 w-3 mr-1" />Limpiar</Button>}
          </div>
          <CardDescription className="text-xs text-[#6B7A8D]">Pega una imagen desde el portapapeles (Ctrl+V), arrastra y suelta un archivo, o haz clic en subir.</CardDescription>
        </CardHeader>
        <CardContent>
          <div ref={dropRef} onPaste={handlePaste} onDrop={handleDrop} onDragOver={handleDragOver} tabIndex={0} className={`relative min-h-[200px] border-2 border-dashed rounded-lg flex flex-col items-center justify-center transition-all duration-200 focus:border-[#3E7BDE] focus:bg-[#EBF2FC]/30 ${image ? 'border-[#3E7BDE]/30 p-4' : 'border-[#D8DFE8] hover:border-[#3E7BDE]/50 hover:bg-[#F5F7FA]/50 cursor-pointer'}`} onClick={() => !image && fileInputRef.current?.click()}>
            {loading && (
              <div className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center rounded-lg z-10">
                <div className="w-8 h-8 border-3 border-[#3E7BDE] border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-[#6B7A8D] mt-3">Procesando imagen...</p>
              </div>
            )}
            {image ? (
              <img src={image} alt="Imagen subida" className="max-h-[400px] max-w-full object-contain rounded-md" />
            ) : (
              <div className="text-center py-8">
                <Upload className="h-12 w-12 text-[#D8DFE8] mx-auto mb-3" />
                <p className="text-sm text-[#6B7A8D]">Pega (Ctrl+V), arrastra o haz clic para subir</p>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </div>
          {error && <div className="flex items-start gap-2 text-[#9C2007] text-sm mt-3 bg-[#9C2007]/5 border border-[#9C2007]/20 rounded-md p-3"><AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" /><div><div className="font-semibold mb-1">Error al procesar la imagen</div><div className="text-xs">{error}</div></div></div>}
        </CardContent>
      </Card>
    </div>
  )
}

// ═════════════════════════════════════════════════
// EDI-TOR (Edita posiciones de un BAPLIE)
// ═════════════════════════════════════════════════
interface LogEntry { msg: string; color: string }

function BaplieEditor() {
  const [file, setFile] = useState<File | null>(null)
  const [changes, setChanges] = useState('')
  const [logs, setLogs] = useState<LogEntry[]>([])
  const logRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const addLog = useCallback((msg: string, color: string = 'white') => {
    setLogs(prev => [...prev, { msg, color }])
    setTimeout(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight }, 50)
  }, [])

  const limpiar = useCallback((t: string | undefined | null) => { return t ? t.toString().trim().replace(/\s+/g, '') : '' }, [])

  const get6Random = useCallback(() => { return Math.floor(Math.random() * 900000 + 100000).toString() }, [])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) { setFile(f); addLog(`Archivo cargado: ${f.name} (${(f.size / 1024).toFixed(1)} KB)`, '#5B9AE8') }
  }, [addLog])

  const procesarArchivo = useCallback(() => {
    setLogs([])
    if (!file) { addLog('Error: Selecciona un archivo BAPLIE', '#FF4444'); return }

    // 1. Parse changes list
    const cambios: Record<string, string> = {}
    changes.split('\n').forEach(l => {
      let p = l.split(/\t|,/)
      if (p.length >= 2) {
        let c = limpiar(p[0]); let pos = limpiar(p[1])
        if (c && pos) cambios[c] = pos
      }
    })
    addLog(`Lista cargada: ${Object.keys(cambios).length} contenedores.`, '#5B9AE8')

    // 2. Read file
    const reader = new FileReader()
    reader.onload = e => {
      const texto = e.target?.result as string
      procesarEdicion(texto, cambios)
    }
    reader.readAsText(file)
  }, [file, changes, addLog, limpiar, get6Random])

  const procesarEdicion = useCallback((texto: string, cambiosMap: Record<string, string>) => {
    let segments = texto.split("'")
    let finalOutput: string[] = []
    let buffer: string[] = []
    let changeCount = 0

    // --- BLOCK 1: Process containers ---
    segments.forEach(seg => {
      let s = seg.trim()
      if (!s) return

      if (s.startsWith('LOC+147+')) {
        if (buffer.length > 0) {
          finalOutput.push(...buffer)
          buffer = []
        }
        buffer.push(s)
      } else if (s.startsWith('EQD')) {
        let parts = s.split('+')
        if (parts[1] === 'CN' && parts[2]) {
          let idRaw = parts[2]
          let idClean = limpiar(idRaw)
          let targetPos: string | null = null

          if (cambiosMap[idClean]) {
            targetPos = cambiosMap[idClean]
          } else {
            for (let key in cambiosMap) {
              if (idClean.includes(key) || key.includes(idClean)) {
                targetPos = cambiosMap[key]
                break
              }
            }
          }

          buffer.push(s)

          if (targetPos) {
            let locIndex = buffer.findIndex(item => item.startsWith('LOC+147+'))
            if (locIndex !== -1) {
              let locParts = buffer[locIndex].split('+')
              let paddedPos = targetPos.toString().padStart(7, '0')
              locParts[2] = paddedPos
              buffer[locIndex] = locParts.join('+')
              addLog(`Modificado: ${idClean} -> ${paddedPos}`, '#2D8A4E')
              changeCount++
            }
          }

          finalOutput.push(...buffer)
          buffer = []
        } else {
          buffer.push(s)
        }
      } else {
        buffer.push(s)
      }
    })

    if (buffer.length > 0) {
      finalOutput.push(...buffer)
    }

    // --- BLOCK 2: Update header ---
    addLog('Actualizando cabecera...', '#0891B2')

    const now = new Date()
    const YY = now.getFullYear().toString().substr(-2)
    const MM = (now.getMonth() + 1).toString().padStart(2, '0')
    const DD = now.getDate().toString().padStart(2, '0')
    const HH = now.getHours().toString().padStart(2, '0')
    const MN = now.getMinutes().toString().padStart(2, '0')

    const dt_colon = `${YY}${MM}${DD}:${HH}${MN}`
    const dt_nocolon = `${YY}${MM}${DD}${HH}${MN}`
    const rand6 = get6Random()
    const uniqueId = `${YY}${MM}${DD}${rand6}`

    // UNB
    let unbIndex = finalOutput.findIndex(s => s.startsWith('UNB'))
    if (unbIndex !== -1) {
      let parts = finalOutput[unbIndex].split('+')
      if (parts.length >= 6) {
        parts[4] = dt_colon
        parts[5] = uniqueId
        finalOutput[unbIndex] = parts.join('+')
      }
    }

    // BGM
    let bgmIndex = finalOutput.findIndex(s => s.startsWith('BGM'))
    if (bgmIndex !== -1) {
      let parts = finalOutput[bgmIndex].split('+')
      if (parts.length >= 3) {
        parts[2] = uniqueId
        finalOutput[bgmIndex] = parts.join('+')
      }
    }

    // DTM+137
    let dtm1Index = finalOutput.findIndex(s => s.startsWith('DTM+137'))
    if (dtm1Index !== -1) {
      let parts = finalOutput[dtm1Index].split('+')
      if (parts.length >= 2) {
        parts[1] = `137:${dt_nocolon}:201`
        finalOutput[dtm1Index] = parts.join('+')
      }
    }

    // DTM+178
    let dtm2Index = finalOutput.findIndex(s => s.startsWith('DTM+178'))
    if (dtm2Index !== -1) {
      let parts = finalOutput[dtm2Index].split('+')
      if (parts.length >= 2) {
        parts[1] = `178:${dt_nocolon}:201`
        finalOutput[dtm2Index] = parts.join('+')
      }
    }

    // UNZ
    let unzIndex = finalOutput.findIndex(s => s.startsWith('UNZ'))
    if (unzIndex !== -1) {
      finalOutput[unzIndex] = `UNZ+1+${uniqueId}'`
      addLog(`UNZ actualizado: UNZ+1+${uniqueId}`, '#0891B2')
    }

    if (changeCount === 0) {
      addLog('No se modificaron contenedores.', '#D97706')
    } else {
      addLog(`PROCESO FINALIZADO. ${changeCount} contenedores modificados. Cabecera y cierre correctos.`, '#2D8A4E')
    }

    // Download
    const content = finalOutput.join("'\n")
    const blob = new Blob([content], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'BAPLIE_V12_FINAL.edi'
    a.click()
    URL.revokeObjectURL(a.href)
    toast({ description: `BAPLIE generado (${changeCount} cambios)`, duration: 3000 })
  }, [addLog, limpiar, get6Random, toast])

  return (
    <div className="space-y-5">
      {/* Log output */}
      {logs.length > 0 && (
        <Card className="bg-white border-[#D8DFE8] shadow-sm animate-fade-in-up">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><Terminal className="h-4 w-4" />Registro</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setLogs([])} className="text-[#6B7A8D] hover:text-[#9C2007] hover:bg-transparent h-7 text-xs"><Eraser className="h-3 w-3 mr-1" />Limpiar</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div ref={logRef} className="bg-[#1A2332] border border-[#2A3A50] rounded-lg p-4 font-mono text-xs leading-relaxed max-h-64 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
              {logs.map((entry, i) => (
                <div key={i} style={{ color: entry.color }}>{entry.msg}</div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* File upload */}
      <Card className="bg-white border-[#D8DFE8] shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><Upload className="h-4 w-4" />Archivo BAPLIE</CardTitle>
          <CardDescription className="text-xs text-[#6B7A8D]">Selecciona el archivo BAPLIE original que quieres editar.</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`relative min-h-[100px] border-2 border-dashed rounded-lg flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${file ? 'border-[#D97706]/30 bg-[#D97706]/5' : 'border-[#D8DFE8] hover:border-[#D97706]/50 hover:bg-[#F5F7FA]'}`}
          >
            {file ? (
              <div className="text-center py-4">
                <FileText className="h-8 w-8 text-[#D97706] mx-auto mb-2" />
                <p className="text-sm font-semibold text-[#1A2332]">{file.name}</p>
                <p className="text-xs text-[#6B7A8D]">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            ) : (
              <div className="text-center py-4">
                <Upload className="h-8 w-8 text-[#D8DFE8] mx-auto mb-2" />
                <p className="text-sm text-[#6B7A8D]">Haz clic para seleccionar archivo .edi</p>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept=".edi,.txt,.baplie" onChange={handleFileChange} className="hidden" />
          </div>
          {file && <Button variant="ghost" size="sm" onClick={() => { setFile(null); if (fileInputRef.current) fileInputRef.current.value = '' }} className="text-[#6B7A8D] hover:text-[#9C2007] hover:bg-transparent h-7 text-xs mt-2"><Eraser className="h-3 w-3 mr-1" />Quitar archivo</Button>}
        </CardContent>
      </Card>

      {/* Changes list */}
      <Card className="bg-white border-[#D8DFE8] shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><Pencil className="h-4 w-4" />Lista de cambios</CardTitle>
          <CardDescription className="text-xs text-[#6B7A8D]">Pega la lista de contenedores con su nueva posicion. Formato: Contenedor [TAB] Posicion (separados por tabulador o coma).</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={changes}
            onChange={(e) => setChanges(e.target.value)}
            placeholder={`Contenedor\tPosicion\nABCD1234567\t010202\nXYZE9876543\t030408`}
            className="min-h-[160px] bg-[#F5F7FA] border-[#D8DFE8] text-[#1A2332] placeholder:text-[#9AA8B8] font-mono text-sm focus:border-[#D97706] focus:ring-[#D97706]/20 resize-y"
          />
        </CardContent>
      </Card>

      {/* Process button */}
      <Button onClick={procesarArchivo} disabled={!file || !changes.trim()} className="w-full bg-[#D97706] hover:bg-[#B86706] text-white font-bold py-6 text-sm transition-all duration-200 active:scale-[0.98]">
        <FileDown className="h-4 w-4 mr-2" />GENERAR NUEVO BAPLIE
      </Button>

      {/* Info */}
      <div className="flex items-start gap-2 text-xs text-[#6B7A8D] bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-3">
        <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
        <div>Importa un BAPLIE, introduce los contenedores con sus nuevas posiciones y genera un nuevo archivo con las posiciones modificadas. La cabecera (UNB, BGM, DTM) se actualiza automaticamente con fecha/hora actuales y un ID unico.</div>
      </div>
    </div>
  )
}

// ═════════════════════════════════════════════════
// BAPLIE SPLITTER (Genera 2 baplies para ver cambios)
// ═════════════════════════════════════════════════
function BaplieSplitter() {
  const [file, setFile] = useState<File | null>(null)
  const [listInput, setListInput] = useState('')
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [hasError, setHasError] = useState(false)
  const logRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const addLog = useCallback((msg: string, color: string = 'white') => {
    setLogs(prev => [...prev, { msg, color }])
    if (color === '#FF4444' || color === 'red') setHasError(true)
    setTimeout(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight }, 50)
  }, [])

  const limpiar = useCallback((t: string | undefined | null) => { return t ? t.toString().trim().replace(/\s+/g, '') : '' }, [])
  const get6Random = useCallback(() => { return Math.floor(Math.random() * 900000 + 100000).toString() }, [])
  const norm7 = useCallback((val: string | undefined) => { if (!val) return '0000000'; return limpiar(val).padStart(7, '0') }, [limpiar])
  const extract7FromEdi = useCallback((val: string | undefined) => { if (!val) return '0000000'; return limpiar(val).substring(0, 7) }, [limpiar])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) { setFile(f); addLog(`Archivo cargado: ${f.name} (${(f.size / 1024).toFixed(1)} KB)`, '#5B9AE8') }
  }, [addLog])

  const modifyBlockPosition = useCallback((block: string[], newPos: string) => {
    return block.map(seg => {
      if (seg.startsWith('LOC+147+')) {
        let p = seg.split('+')
        p[2] = newPos
        return p.join('+')
      }
      return seg
    })
  }, [])

  const updateHeader = useCallback((segments: string[], suffix: string) => {
    let segsCopy = [...segments]

    const now = new Date()
    const YY = now.getFullYear().toString().substr(-2)
    const MM = (now.getMonth() + 1).toString().padStart(2, '0')
    const DD = now.getDate().toString().padStart(2, '0')
    const HH = now.getHours().toString().padStart(2, '0')
    const MN = now.getMinutes().toString().padStart(2, '0')

    const dt_colon = `${YY}${MM}${DD}:${HH}${MN}`
    const dt_nocolon = `${YY}${MM}${DD}${HH}${MN}`
    const rand6 = get6Random()
    const uniqueId = `${YY}${MM}${DD}${rand6}${suffix}`

    let i = segsCopy.findIndex(s => s.startsWith('UNB'))
    if (i !== -1) { let p = segsCopy[i].split('+'); if (p.length >= 6) { p[4] = dt_colon; p[5] = uniqueId; segsCopy[i] = p.join('+') } }

    i = segsCopy.findIndex(s => s.startsWith('BGM'))
    if (i !== -1) { let p = segsCopy[i].split('+'); if (p.length >= 3) { p[2] = uniqueId; segsCopy[i] = p.join('+') } }

    i = segsCopy.findIndex(s => s.startsWith('DTM+137'))
    if (i !== -1) { let p = segsCopy[i].split('+'); if (p.length >= 2) { p[1] = `137:${dt_nocolon}:201`; segsCopy[i] = p.join('+') } }

    i = segsCopy.findIndex(s => s.startsWith('DTM+178'))
    if (i !== -1) { let p = segsCopy[i].split('+'); if (p.length >= 2) { p[1] = `178:${dt_nocolon}:201`; segsCopy[i] = p.join('+') } }

    return segsCopy
  }, [get6Random])

  const buildFinalFile = useCallback((headerSegs: string[], bodySegs: string[], suffix: string) => {
    let finalOutput: string[] = []
    let updatedHeader = updateHeader(headerSegs, suffix)
    finalOutput.push(...updatedHeader)
    finalOutput.push(...bodySegs)

    let count = finalOutput.length
    let unbSeg = finalOutput.find(s => s.startsWith('UNB'))
    let currentId = 'UNKNOWN'
    if (unbSeg) {
      let parts = unbSeg.split('+')
      if (parts.length >= 6) currentId = parts[5]
    }

    finalOutput.push(`UNT+${count}+1`)
    finalOutput.push(`UNZ+1+${currentId}`)

    return finalOutput.join("'\n")
  }, [updateHeader])

  const descargar = useCallback((cont: string, nombre: string) => {
    const blob = new Blob([cont], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = nombre
    a.click()
    URL.revokeObjectURL(a.href)
  }, [])

  const procesar = useCallback(() => {
    setLogs([])
    setHasError(false)

    if (!file) { addLog('Error: Selecciona un archivo BAPLIE', '#FF4444'); return }

    const map: Record<string, { from: string; to: string }> = {}
    const lineas = listInput.split('\n')
    lineas.forEach(l => {
      let p = l.split(/\t|,/)
      if (p.length >= 3) {
        let c = limpiar(p[0])
        if (c) map[c] = { from: norm7(p[1]), to: norm7(p[2]) }
      }
    })
    addLog(`Lista cargada: ${Object.keys(map).length} contenedores.`, '#5B9AE8')

    const reader = new FileReader()
    reader.onload = e => {
      const texto = e.target?.result as string
      splitAndProcess(texto, map)
    }
    reader.readAsText(file)
  }, [file, listInput, addLog, limpiar, norm7])

  const splitAndProcess = useCallback((texto: string, map: Record<string, { from: string; to: string }>) => {
    let segments = texto.split("'")

    // --- Separate header / body ---
    let headerSegments: string[] = []
    let bodySegments: string[] = []
    let bodyStarted = false

    segments.forEach(s => {
      let cleanS = s.trim()
      if (!cleanS) return
      if (cleanS.startsWith('LOC+147')) {
        bodyStarted = true
        bodySegments.push(cleanS)
      } else if (bodyStarted) {
        bodySegments.push(cleanS)
      } else {
        headerSegments.push(cleanS)
      }
    })

    // --- Process body (block logic) ---
    let body1: string[] = []
    let body2: string[] = []
    let currentBlock: string[] = []
    let foundInMap = false
    let blockTargetPos: string | null = null

    bodySegments.forEach(seg => {
      if (seg.startsWith('LOC+147+')) {
        // Process previous block
        if (currentBlock.length > 0) {
          if (foundInMap) {
            body1.push(...currentBlock)
            let modifiedBlock = modifyBlockPosition(currentBlock, blockTargetPos!)
            body2.push(...modifiedBlock)
          }
        }
        // Start new block
        currentBlock = [seg]
        foundInMap = false
        blockTargetPos = null
      } else {
        currentBlock.push(seg)

        if (seg.startsWith('EQD')) {
          let parts = seg.split('+')
          if (parts[1] === 'CN' && parts[2]) {
            let idClean = limpiar(parts[2])
            if (map[idClean]) {
              let locIndex = currentBlock.findIndex(i => i.startsWith('LOC+147+'))
              let currentPos7 = '0000000'
              if (locIndex !== -1) {
                currentPos7 = extract7FromEdi(currentBlock[locIndex].split('+')[2])
              }
              if (currentPos7 === map[idClean].from) {
                foundInMap = true
                blockTargetPos = map[idClean].to
                addLog(`OK: ${idClean} (bloque completo)`, '#2D8A4E')
              } else {
                addLog(`ERROR: ${idClean} | EDI: ${currentPos7} != Lista: ${map[idClean].from}`, '#FF4444')
              }
            }
          }
        }
      }
    })

    // Process last block
    if (currentBlock.length > 0) {
      if (foundInMap) {
        body1.push(...currentBlock)
        let modifiedBlock = modifyBlockPosition(currentBlock, blockTargetPos!)
        body2.push(...modifiedBlock)
      }
    }

    if (body1.length === 0) {
      addLog('Aviso: No se genero cuerpo (contenedores no encontrados o errores).', '#D97706')
      return
    }

    // --- Generate files ---
    addLog('Generando Archivo 1 (FROM)...', '#D97706')
    const file1 = buildFinalFile(headerSegments, body1, 'A')
    descargar(file1, 'BAPLIE_1_FROM.edi')

    addLog('Generando Archivo 2 (TO)...', '#D97706')
    const file2 = buildFinalFile(headerSegments, body2, 'B')
    setTimeout(() => descargar(file2, 'BAPLIE_2_TO.edi'), 500)

    addLog('Proceso finalizado. Bloques completos generados.', '#2D8A4E')
    toast({ description: '2 BAPLIEs generados correctamente', duration: 3000 })
  }, [addLog, limpiar, extract7FromEdi, modifyBlockPosition, buildFinalFile, descargar, toast])

  return (
    <div className="space-y-5">
      {/* Error banner */}
      {hasError && (
        <div className="flex items-center gap-2 text-[#9C2007] text-sm bg-[#9C2007]/5 border border-[#9C2007]/20 rounded-lg p-3 animate-fade-in-up">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span className="font-semibold">Hay errores en el proceso. Revisa el registro.</span>
        </div>
      )}

      {/* Log output */}
      {logs.length > 0 && (
        <Card className="bg-white border-[#D8DFE8] shadow-sm animate-fade-in-up">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><Terminal className="h-4 w-4" />Registro de operacion</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => { setLogs([]); setHasError(false) }} className="text-[#6B7A8D] hover:text-[#9C2007] hover:bg-transparent h-7 text-xs"><Eraser className="h-3 w-3 mr-1" />Limpiar</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div ref={logRef} className="bg-[#1A2332] border border-[#2A3A50] rounded-lg p-4 font-mono text-xs leading-relaxed max-h-64 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
              {logs.map((entry, i) => (
                <div key={i} style={{ color: entry.color }}>{entry.msg}</div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* File upload */}
      <Card className="bg-white border-[#D8DFE8] shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><Upload className="h-4 w-4" />Archivo BAPLIE Original</CardTitle>
          <CardDescription className="text-xs text-[#6B7A8D]">Selecciona el archivo BAPLIE original.</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`relative min-h-[100px] border-2 border-dashed rounded-lg flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${file ? 'border-[#0891B2]/30 bg-[#0891B2]/5' : 'border-[#D8DFE8] hover:border-[#0891B2]/50 hover:bg-[#F5F7FA]'}`}
          >
            {file ? (
              <div className="text-center py-4">
                <FileText className="h-8 w-8 text-[#0891B2] mx-auto mb-2" />
                <p className="text-sm font-semibold text-[#1A2332]">{file.name}</p>
                <p className="text-xs text-[#6B7A8D]">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            ) : (
              <div className="text-center py-4">
                <Upload className="h-8 w-8 text-[#D8DFE8] mx-auto mb-2" />
                <p className="text-sm text-[#6B7A8D]">Haz clic para seleccionar archivo .edi</p>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept=".edi,.txt,.baplie" onChange={handleFileChange} className="hidden" />
          </div>
          {file && <Button variant="ghost" size="sm" onClick={() => { setFile(null); if (fileInputRef.current) fileInputRef.current.value = '' }} className="text-[#6B7A8D] hover:text-[#9C2007] hover:bg-transparent h-7 text-xs mt-2"><Eraser className="h-3 w-3 mr-1" />Quitar archivo</Button>}
        </CardContent>
      </Card>

      {/* Changes list (3 columns) */}
      <Card className="bg-white border-[#D8DFE8] shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><GitCompare className="h-4 w-4" />Lista Excel (3 Columnas)</CardTitle>
          <CardDescription className="text-xs text-[#6B7A8D]">Formato: <strong>Contenedor | From | To</strong> (separados por tabulador o coma). Genera un BAPLIE con posicion FROM y otro con posicion TO.</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={listInput}
            onChange={(e) => setListInput(e.target.value)}
            placeholder={`Contenedor\tFrom\tTo\nABCD1234567\t010202\t030304\nXYZE9876543\t040405\t050506`}
            className="min-h-[160px] bg-[#F5F7FA] border-[#D8DFE8] text-[#1A2332] placeholder:text-[#9AA8B8] font-mono text-sm focus:border-[#0891B2] focus:ring-[#0891B2]/20 resize-y"
          />
        </CardContent>
      </Card>

      {/* Process button */}
      <Button onClick={procesar} disabled={!file || !listInput.trim()} className="w-full bg-[#0891B2] hover:bg-[#067A96] text-white font-bold py-6 text-sm transition-all duration-200 active:scale-[0.98]">
        <GitCompare className="h-4 w-4 mr-2" />GENERAR 2 BAPLIES
      </Button>

      {/* Info */}
      <div className="flex items-start gap-2 text-xs text-[#6B7A8D] bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-3">
        <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
        <div>Genera dos BAPLIEs a partir del original: uno con la posicion inicial (FROM) y otro con la posicion final (TO). Solo se incluyen los contenedores de la lista. Si la posicion FROM no coincide con la del archivo, se mostrara un error en el registro.</div>
      </div>
    </div>
  )
}

// ═════════════════════════════════════════════════
// DUMMIES (Añade contenedores dummy a un BAPLIE)
// ═════════════════════════════════════════════════
// Columnas de entrada (tab-separated, primera linea = cabecera):
// 0:CONTAINER NO  1:SZTP  2:POD  3:HANDLING  4:SHIP LOC (L)  5:SHIP LOC (D)
// 6:IMDG  7:IMDG2  8:IMDG3  9:UNNO  10:UNNO2  11:UNNO3
// 12:OPR  13:POL  14:FE  15:SZTP2  16:PRIVATE SZTP  17:CARGO TYPE  18:TEMP  19:WGT
//
// Segmentos EDIFACT por dummy (9 segmentos):
// LOC+147+{position}::5  MEA+VGM++KGM:{weight}  LOC+9+{pol}  LOC+11+{pod}
// LOC+76+ESVLC  LOC+83+{pol}  RFF+BM:1  EQD+CN+{container}+{sztp}+++{FE}  NAD+CA+{opr}:172:20

function DummiesApp() {
  const [file, setFile] = useState<File | null>(null)
  const [listInput, setListInput] = useState('')
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [hasError, setHasError] = useState(false)
  const logRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const addLog = useCallback((msg: string, color: string = 'white') => {
    setLogs(prev => [...prev, { msg, color }])
    if (color === '#FF4444' || color === 'red') setHasError(true)
    setTimeout(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight }, 50)
  }, [])

  const limpiar = useCallback((t: string | undefined | null) => { return t ? t.toString().trim().replace(/\s+/g, '') : '' }, [])
  const get6Random = useCallback(() => { return Math.floor(Math.random() * 900000 + 100000).toString() }, [])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) { setFile(f); addLog(`Archivo cargado: ${f.name} (${(f.size / 1024).toFixed(1)} KB)`, '#5B9AE8') }
  }, [addLog])

  const procesar = useCallback(() => {
    setLogs([])
    setHasError(false)

    if (!file) { addLog('Error: Selecciona un archivo BAPLIE', '#FF4444'); return }
    if (!listInput.trim()) { addLog('Error: Pega la lista de dummies', '#FF4444'); return }

    // Parse tab-separated input (skip header row if detected)
    const lines = listInput.split('\n').filter(l => l.trim())
    if (lines.length === 0) { addLog('Error: Lista vacia', '#FF4444'); return }

    // Detect header: if first row contains "CONTAINER" skip it
    let startIdx = 0
    if (lines[0].toUpperCase().includes('CONTAINER')) {
      startIdx = 1
      addLog('Cabecera detectada, saltando primera linea', '#0891B2')
    }

    const dummies: { container: string; position: string; pod: string; pol: string; sztp: string; weight: string; opr: string; fe: string }[] = []

    for (let i = startIdx; i < lines.length; i++) {
      const parts = lines[i].split('\t')
      if (parts.length < 14) {
        addLog(`Linea ${i + 1}: solo ${parts.length} columnas (necesita al menos 14)`, '#FF4444')
        continue
      }

      const container = limpiar(parts[0]).toUpperCase()
      const sztp = limpiar(parts[1]).toUpperCase()
      const pod = limpiar(parts[2]).toUpperCase()
      const position = limpiar(parts[4]).padStart(7, '0')
      const opr = limpiar(parts[12]).toUpperCase()
      const pol = limpiar(parts[13]).toUpperCase()
      const fe = limpiar(parts[14]).toUpperCase()
      const weight = parts.length > 19 ? limpiar(parts[19]) : '0'

      // Validate container
      if (!/^[A-Z]{4}\d{7}$/.test(container)) {
        addLog(`Linea ${i + 1}: contenedor invalido "${container}"`, '#FF4444')
        continue
      }
      // Validate position
      if (!/^\d{4,7}$/.test(limpiar(parts[4]))) {
        addLog(`Linea ${i + 1}: posicion invalida "${parts[4]}"`, '#FF4444')
        continue
      }

      dummies.push({ container, position, pod, pol, sztp, weight, opr, fe })
      addLog(`OK: ${container} pos=${position} ${pol}>${pod} ${sztp} ${weight}kg ${opr} FE=${fe || '-'}`, '#2D8A4E')
    }

    if (dummies.length === 0) {
      addLog('Error: No hay dummies validos en la lista', '#FF4444')
      return
    }
    addLog(`${dummies.length} dummies validos. Procesando archivo...`, '#5B9AE8')

    const reader = new FileReader()
    reader.onload = e => {
      const texto = e.target?.result as string
      insertDummies(texto, dummies)
    }
    reader.readAsText(file)
  }, [file, listInput, addLog, limpiar])

  const insertDummies = useCallback((texto: string, dummies: { container: string; position: string; pod: string; pol: string; sztp: string; weight: string; opr: string; fe: string }[]) => {
    let segments = texto.split("'").map(s => s.trim()).filter(s => s)

    // Find key segments
    const unhIndex = segments.findIndex(s => s.startsWith('UNH'))
    if (unhIndex === -1) { addLog('Error: No se encontro segmento UNH', '#FF4444'); return }

    const unzIndex = segments.findIndex(s => s.startsWith('UNZ'))
    if (unzIndex === -1) { addLog('Error: No se encontro segmento UNZ', '#FF4444'); return }

    const untIndex = segments.findIndex((s, i) => i > unhIndex && s.startsWith('UNT'))

    // Build dummy segments (9 per dummy)
    let extraSegments = 0
    const dummySegments: string[] = []
    dummies.forEach(d => {
      const feCode = d.fe || '5' // default 5 if empty
      dummySegments.push(
        `LOC+147+${d.position}::5`,
        `MEA+VGM++KGM:${d.weight}`,
        `LOC+9+${d.pol}`,
        `LOC+11+${d.pod}`,
        `LOC+76+ESVLC`,
        `LOC+83+${d.pol}`,
        `RFF+BM:1`,
        `EQD+CN+${d.container}+${d.sztp}+++${feCode}`,
        `NAD+CA+${d.opr}:172:20`
      )
      extraSegments += 9
    })

    // Insert dummy segments before UNT (or before UNZ if no UNT)
    const insertAt = untIndex !== -1 ? untIndex : unzIndex
    segments.splice(insertAt, 0, ...dummySegments)

    // Remove old UNT if exists
    const newUntIdx = segments.findIndex((s, i) => i > unhIndex && s.startsWith('UNT'))
    if (newUntIdx !== -1) {
      segments.splice(newUntIdx, 1)
    }

    // Update header with new timestamp and ID
    const now = new Date()
    const YY = now.getFullYear().toString().substr(-2)
    const MM = (now.getMonth() + 1).toString().padStart(2, '0')
    const DD = now.getDate().toString().padStart(2, '0')
    const HH = now.getHours().toString().padStart(2, '0')
    const MN = now.getMinutes().toString().padStart(2, '0')
    const dt_colon = `${YY}${MM}${DD}:${HH}${MN}`
    const dt_nocolon = `${YY}${MM}${DD}${HH}${MN}`
    const rand6 = get6Random()
    const uniqueId = `${YY}${MM}${DD}${rand6}`

    let unbIdx = segments.findIndex(s => s.startsWith('UNB'))
    if (unbIdx !== -1) {
      let p = segments[unbIdx].split('+')
      if (p.length >= 6) { p[4] = dt_colon; p[5] = uniqueId; segments[unbIdx] = p.join('+') }
    }
    let bgmIdx = segments.findIndex(s => s.startsWith('BGM'))
    if (bgmIdx !== -1) {
      let p = segments[bgmIdx].split('+')
      if (p.length >= 3) { p[2] = uniqueId; segments[bgmIdx] = p.join('+') }
    }
    let dtm1Idx = segments.findIndex(s => s.startsWith('DTM+137'))
    if (dtm1Idx !== -1) {
      let p = segments[dtm1Idx].split('+')
      if (p.length >= 2) { p[1] = `137:${dt_nocolon}:201`; segments[dtm1Idx] = p.join('+') }
    }
    let dtm2Idx = segments.findIndex(s => s.startsWith('DTM+178'))
    if (dtm2Idx !== -1) {
      let p = segments[dtm2Idx].split('+')
      if (p.length >= 2) { p[1] = `178:${dt_nocolon}:201`; segments[dtm2Idx] = p.join('+') }
    }

    // Calculate UNT: count segments from UNH to where UNZ is (inclusive of UNH, exclusive of UNZ), +1 for UNT itself
    const newUnzIdx = segments.findIndex(s => s.startsWith('UNZ'))
    const segmentsFromUnh = newUnzIdx - unhIndex // UNH + everything between UNH and UNZ
    const untCount = segmentsFromUnh + 1 // +1 for the UNT segment itself

    // Insert UNT before UNZ
    segments.splice(newUnzIdx, 0, `UNT+${untCount}+1`)

    // Update UNZ
    const finalUnzIdx = segments.findIndex(s => s.startsWith('UNZ'))
    if (finalUnzIdx !== -1) {
      segments[finalUnzIdx] = `UNZ+1+${uniqueId}`
    }

    addLog(`UNT+${untCount}+1 (segmentos UNH a UNT inclusive)`, '#0891B2')
    addLog(`Insertados ${dummies.length} dummies (${extraSegments} segmentos)`, '#2D8A4E')

    // Build final content and auto-download
    const content = segments.join("'\n") + "'"
    const blob = new Blob([content], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'BAPLIE_CON_DUMMIES.edi'
    a.click()
    URL.revokeObjectURL(a.href)
    addLog('PROCESO FINALIZADO. Archivo descargado.', '#2D8A4E')
    toast({ description: `BAPLIE con ${dummies.length} dummies generado`, duration: 3000 })
  }, [addLog, limpiar, get6Random, toast])

  return (
    <div className="space-y-5">
      {/* Error banner */}
      {hasError && (
        <div className="flex items-center gap-2 text-[#9C2007] text-sm bg-[#9C2007]/5 border border-[#9C2007]/20 rounded-lg p-3 animate-fade-in-up">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span className="font-semibold">Hay errores en el proceso. Revisa el registro.</span>
        </div>
      )}

      {/* Log output */}
      {logs.length > 0 && (
        <Card className="bg-white border-[#D8DFE8] shadow-sm animate-fade-in-up">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><Terminal className="h-4 w-4" />Registro de operacion</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => { setLogs([]); setHasError(false) }} className="text-[#6B7A8D] hover:text-[#9C2007] hover:bg-transparent h-7 text-xs"><Eraser className="h-3 w-3 mr-1" />Limpiar</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div ref={logRef} className="bg-[#1A2332] border border-[#2A3A50] rounded-lg p-4 font-mono text-xs leading-relaxed max-h-64 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
              {logs.map((entry, i) => (
                <div key={i} style={{ color: entry.color }}>{entry.msg}</div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* File upload */}
      <Card className="bg-white border-[#D8DFE8] shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><Upload className="h-4 w-4" />Archivo BAPLIE</CardTitle>
          <CardDescription className="text-xs text-[#6B7A8D]">Selecciona el archivo BAPLIE original al que quieres añadir los dummies.</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`relative min-h-[100px] border-2 border-dashed rounded-lg flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${file ? 'border-[#EA580C]/30 bg-[#EA580C]/5' : 'border-[#D8DFE8] hover:border-[#EA580C]/50 hover:bg-[#F5F7FA]'}`}
          >
            {file ? (
              <div className="text-center py-4">
                <FileText className="h-8 w-8 text-[#EA580C] mx-auto mb-2" />
                <p className="text-sm font-semibold text-[#1A2332]">{file.name}</p>
                <p className="text-xs text-[#6B7A8D]">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            ) : (
              <div className="text-center py-4">
                <Upload className="h-8 w-8 text-[#D8DFE8] mx-auto mb-2" />
                <p className="text-sm text-[#6B7A8D]">Haz clic para seleccionar archivo .edi</p>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept=".edi,.txt,.baplie" onChange={handleFileChange} className="hidden" />
          </div>
          {file && <Button variant="ghost" size="sm" onClick={() => { setFile(null); if (fileInputRef.current) fileInputRef.current.value = '' }} className="text-[#6B7A8D] hover:text-[#9C2007] hover:bg-transparent h-7 text-xs mt-2"><Eraser className="h-3 w-3 mr-1" />Quitar archivo</Button>}
        </CardContent>
      </Card>

      {/* Dummies list (tab-separated 20 columns) */}
      <Card className="bg-white border-[#D8DFE8] shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-[#6B7A8D] flex items-center gap-2"><PackagePlus className="h-4 w-4" />Lista de Dummies</CardTitle>
          <CardDescription className="text-xs text-[#6B7A8D]">
            Pega la tabla desde Excel (tab-separated). Columnas clave: <strong>CONTAINER NO, SZTP, POD, SHIP LOC (L), OPR, POL, FE, WGT</strong>. La primera linea se ignora si es cabecera.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={listInput}
            onChange={(e) => setListInput(e.target.value)}
            placeholder={`CONTAINER NO\tSZTP\tPOD\tHANDLING\tSHIP LOC (L)\tSHIP LOC (D)\tIMDG\tIMDG2\tIMDG3\tUNNO\tUNNO2\tUNNO3\tOPR\tPOL\tFE\tSZTP2\tPRIVATE SZTP\tCARGO TYPE\tTEMP (C)\tWGT\nXXXX1111111\t45R0\tECGYE\t\t640012\t\t\t\t\t\t\tMSC\tESVLC\tE\t45R0\t40RH\tEmpty\t\t4700`}
            className="min-h-[180px] bg-[#F5F7FA] border-[#D8DFE8] text-[#1A2332] placeholder:text-[#9AA8B8] font-mono text-xs focus:border-[#EA580C] focus:ring-[#EA580C]/20 resize-y"
          />
        </CardContent>
      </Card>

      {/* Process button */}
      <Button onClick={procesar} disabled={!file || !listInput.trim()} className="w-full bg-[#EA580C] hover:bg-[#C7500A] text-white font-bold py-6 text-sm transition-all duration-200 active:scale-[0.98]">
        <PackagePlus className="h-4 w-4 mr-2" />AÑADIR DUMMIES AL BAPLIE
      </Button>

      {/* Info */}
      <div className="flex items-start gap-2 text-xs text-[#6B7A8D] bg-[#F5F7FA] border border-[#D8DFE8] rounded-md p-3">
        <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-[#1A2332]">Dummies EDIFACT (9 segmentos por dummy):</span> LOC+147 (posicion 7 digitos), MEA+VGM (peso), LOC+9 (POL), LOC+11 (POD), LOC+76 (siempre ESVLC), LOC+83 (POL), RFF+BM:1, EQD+CN (contenedor + SZTP + FE), NAD+CA (operador). El UNT se recalcula automaticamente. La cabecera se actualiza con fecha/hora actuales.
        </div>
      </div>
    </div>
  )
}

// ═════════════════════════════════════════════════
// CHAT PANEL (integrated, uses Z.ai SDK via API)
// ═════════════════════════════════════════════════
interface ChatMsg { role: 'user' | 'assistant'; content: string; searched?: boolean }

function ChatPanel() {
  const [messages, setMessages] = useState<ChatMsg[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const chatRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight
  }, [messages, loading])

  const handleSend = useCallback(async () => {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: text }])
    setLoading(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, { role: 'user', content: text }] }),
      })
      const data = await res.json()
      const reply = data.text || data.error || 'Sin respuesta'
      setMessages(prev => [...prev, { role: 'assistant', content: reply, searched: !!data.searched }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Error de conexion. Intenta de nuevo.' }])
    } finally {
      setLoading(false)
    }
  }, [input, messages, loading])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }, [handleSend])

  return (
    <div className="flex flex-col" style={{ height: 'calc(100% - 44px)' }}>
      {/* Messages area */}
      <div ref={chatRef} className="flex-1 overflow-y-auto p-3 space-y-3 min-h-0">
        {messages.length === 0 && (
          <div className="text-center text-[#9AA8B8] text-xs py-8">
            <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-30" />
            <p className="font-semibold">Chat MSaYYeS</p>
            <p className="mt-1">Asistente experto en logistica maritima, contenedores y EDIFACT/BAPLIE</p>
            <p className="mt-2 text-[10px] opacity-60">Busca informacion actualizada en internet (MarineTraffic, VesselFinder, etc.)</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] px-3 py-2 rounded-lg text-xs leading-relaxed whitespace-pre-wrap ${
              m.role === 'user'
                ? 'bg-[#3E7BDE] text-white rounded-br-sm'
                : 'bg-[#F5F7FA] text-[#1A2332] border border-[#D8DFE8] rounded-bl-sm'
            }`}>
              {m.content}
              {m.role === 'assistant' && m.searched && (
                <div className="mt-1.5 pt-1.5 border-t border-[#D8DFE8]/50 flex items-center gap-1 text-[10px] text-[#3E7BDE]">
                  <Search className="h-3 w-3" />
                  <span>Informacion verificada en internet</span>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-[#F5F7FA] border border-[#D8DFE8] px-3 py-2 rounded-lg rounded-bl-sm text-xs text-[#6B7A8D] flex items-center gap-1.5">
              <Search className="h-3 w-3 animate-pulse" />
              <span className="animate-pulse">Buscando</span>
              <span className="animate-pulse" style={{animationDelay:'0.2s'}}>.</span>
              <span className="animate-pulse" style={{animationDelay:'0.4s'}}>.</span>
              <span className="animate-pulse" style={{animationDelay:'0.6s'}}>.</span>
            </div>
          </div>
        )}
      </div>
      {/* Input area */}
      <div className="border-t border-[#D8DFE8] p-3 bg-white flex-shrink-0">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escribe tu pregunta..."
            className="flex-1 px-3 py-2 text-sm bg-[#F5F7FA] border border-[#D8DFE8] rounded-lg focus:border-[#3E7BDE] focus:ring-2 focus:ring-[#3E7BDE]/20 focus:outline-none resize-none min-h-[40px] max-h-[80px]"
            rows={1}
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="p-2.5 rounded-lg bg-[#3E7BDE] text-white hover:bg-[#2D6BC9] disabled:opacity-40 disabled:cursor-not-allowed transition-all flex-shrink-0"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

// ═════════════════════════════════════════════════
// NAVIGATION & LAYOUT
// ═════════════════════════════════════════════════
type ToolId = 'extractor' | 'comparador' | 'tablas' | 'ocr' | 'editor' | 'splitter' | 'dummies' | null

const TOOLS: { id: ToolId; label: string; desc: string; color: string; icon: React.ElementType }[] = [
  { id: 'extractor', label: 'Extractor', desc: 'Numeros de contenedor', color: '#3E7BDE', icon: Search },
  { id: 'comparador', label: 'Comparador', desc: 'Comparar listas', color: '#5B9AE8', icon: ArrowLeftRight },
  { id: 'tablas', label: 'Tablas', desc: 'Separar columnas PDF', color: '#7C3AED', icon: Columns3 },
  { id: 'ocr', label: 'OCR', desc: 'Leer texto de imagen', color: '#059669', icon: ScanLine },
  { id: 'editor', label: 'Edi-Tor', desc: 'Editar posiciones BAPLIE', color: '#D97706', icon: Pencil },
  { id: 'splitter', label: 'Baplie Splitter', desc: 'Ver cambios BAPLIE', color: '#0891B2', icon: GitCompare },
  { id: 'dummies', label: 'Dummies', desc: 'Añadir dummies BAPLIE', color: '#EA580C', icon: PackagePlus },
]

function SidebarLogo() {
  return (
    <div className="py-4 px-4 border-b border-[#2A3A50]">
      <div className="logo-gradient text-2xl font-black tracking-tight leading-tight">MSaYYeS</div>
      <div className="text-sm font-extrabold tracking-wide mt-0.5" style={{ color: '#E8ECF1' }}>
        <span className="title-red">B</span>asic <span className="title-red">T</span>ools
      </div>
    </div>
  )
}

function TitleBar({ toolId, toolLabel, onHome }: { toolId: ToolId; toolLabel: string; onHome: () => void }) {
  return (
    <div className="h-[52px] bg-[#1A2332] border-b border-[#2A3A50] flex items-center px-4 flex-shrink-0">
      <button
        onClick={onHome}
        className="mr-3 p-1.5 rounded-md text-[#8A9AB5] hover:text-white hover:bg-[#2A3545] transition-all"
        title="Volver al inicio"
      >
        <Home className="h-4 w-4" />
      </button>
      <div className="flex items-center">
        <span className="text-lg font-extrabold tracking-wide" style={{ color: '#E8ECF1' }}>
          <span className="title-red">{toolLabel[0]}</span>{toolLabel.slice(1)}
        </span>
      </div>
    </div>
  )
}

export default function BasicToolsApp() {
  const [activeTool, setActiveTool] = useState<ToolId>(null)
  const [chatOpen, setChatOpen] = useState(false)

  const handleToolClick = useCallback((id: ToolId) => {
    setActiveTool(id)
  }, [])

  const handleHome = useCallback(() => {
    setActiveTool(null)
  }, [])

  const activeToolData = TOOLS.find(t => t.id === activeTool)
  const activeToolLabel = activeToolData?.label || ''

  // ─── HOME PAGE (no sidebar) ───
  if (activeTool === null) {
    return (
      <div className="min-h-screen flex flex-col bg-[#1A2332] relative overflow-hidden">
        {/* Background decorative orbs */}
        <div className="bg-blur-orb-1" style={{ top: '-10%', left: '-5%' }} />
        <div className="bg-blur-orb-2" style={{ bottom: '-10%', right: '-5%' }} />

        {/* Main content centered */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 relative z-10">
          {/* Logo */}
          <div className="text-center mb-16 animate-fade-in-up">
            <Image src="/logo.png" alt="MSaYYeS" width={200} height={200} className="mx-auto mb-4" priority />
            <div className="text-2xl sm:text-3xl font-extrabold tracking-wide" style={{ color: '#E8ECF1' }}>
              <span className="title-red">B</span>asic <span className="title-red">T</span>ools
            </div>
          </div>

          {/* App Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5 max-w-4xl w-full animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
            {TOOLS.map(tool => (
              <button
                key={tool.id}
                onClick={() => handleToolClick(tool.id)}
                className="group flex flex-col items-center gap-3 bg-[#2A3545] hover:bg-[#323F52] border border-[#3A4A5C] rounded-xl p-6 transition-all duration-200 hover:scale-105 hover:shadow-lg active:scale-95"
              >
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-200 group-hover:scale-110" style={{ backgroundColor: tool.color + '1A' }}>
                  <tool.icon className="h-8 w-8" style={{ color: tool.color }} />
                </div>
                <div className="text-center">
                  <div className="text-white font-bold text-sm">{tool.label}</div>
                  <div className="text-[#8A9AB5] text-[10px] mt-0.5">{tool.desc}</div>
                </div>
              </button>
            ))}
            {/* Chat card */}
            <button
              onClick={() => setChatOpen(prev => !prev)}
              className="group flex flex-col items-center gap-3 bg-[#2A3545] hover:bg-[#323F52] border border-[#3A4A5C] rounded-xl p-6 transition-all duration-200 hover:scale-105 hover:shadow-lg active:scale-95"
            >
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-200 group-hover:scale-110" style={{ backgroundColor: '#EA580C1A' }}>
                <MessageCircle className="h-8 w-8" style={{ color: '#EA580C' }} />
              </div>
              <div className="text-center">
                <div className="text-white font-bold text-sm">Chat</div>
                <div className="text-[#8A9AB5] text-[10px] mt-0.5">Asistente IA</div>
              </div>
            </button>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center text-[#4A5568] text-xs py-4 relative z-10">
          &copy; {new Date().getFullYear()} <a href="mailto:msayyes@gmail.com" className="hover:text-[#8A9AB5] transition-colors">msayyes@gmail.com</a>
        </div>

        {/* ChatBot floating button */}
        <button onClick={() => setChatOpen(!chatOpen)} className="fixed bottom-5 right-5 z-50 w-12 h-12 rounded-full bg-[#3E7BDE] text-white shadow-lg hover:bg-[#2D6BC9] transition-all duration-200 flex items-center justify-center hover:scale-105 active:scale-95" title="Abrir chat">
          <MessageCircle className="h-5 w-5" />
        </button>
        {chatOpen && (
          <div className="fixed bottom-20 right-5 z-50 w-[400px] h-[560px] bg-white border border-[#D8DFE8] rounded-xl shadow-2xl overflow-hidden animate-fade-in-up">
            <div className="bg-[#1A2332] text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2"><MessageCircle className="h-4 w-4" /><span className="font-semibold text-sm">Chat MSaYYeS</span></div>
              <button onClick={() => setChatOpen(false)} className="text-white/70 hover:text-white"><X className="h-4 w-4" /></button>
            </div>
            <ChatPanel />
          </div>
        )}
      </div>
    )
  }

  // ─── TOOL PAGE (with sidebar + title bar) ───
  return (
    <div className="min-h-screen flex bg-[#F5F7FA]">
      {/* Sidebar */}
      <aside className="w-[220px] min-h-screen bg-[#1A2332] border-r border-[#2A3A50] flex flex-col flex-shrink-0">
        {/* Logo */}
        <SidebarLogo />

        {/* Tools Navigation */}
        <nav className="flex-1 py-3 px-2 space-y-1">
          {TOOLS.map(tool => {
            const isActive = activeTool === tool.id
            return (
              <button
                key={tool.id}
                onClick={() => handleToolClick(tool.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${isActive ? 'bg-[#3E7BDE]/15 text-white' : 'text-[#8A9AB5] hover:bg-[#2A3545] hover:text-white'}`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all ${isActive ? 'scale-110' : ''}`} style={{ backgroundColor: tool.color + (isActive ? '33' : '1A') }}>
                  <tool.icon className="h-4 w-4" style={{ color: tool.color }} />
                </div>
                <div className="text-left min-w-0">
                  <div className={`text-sm font-semibold truncate ${isActive ? 'text-white' : ''}`}>{tool.label}</div>
                  <div className="text-[10px] text-[#6B7A8D] truncate">{tool.desc}</div>
                </div>
              </button>
            )
          })}
        </nav>

        {/* Home button */}
        <div className="p-2 border-t border-[#2A3A50]">
          <button
            onClick={handleHome}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#8A9AB5] hover:text-white hover:bg-[#2A3545] transition-all duration-200"
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#6B7A8D1A' }}>
              <Home className="h-4 w-4" style={{ color: '#8A9AB5' }} />
            </div>
            <div className="text-left">
              <div className="text-sm font-semibold">Inicio</div>
              <div className="text-[10px] text-[#6B7A8D]">Volver al inicio</div>
            </div>
          </button>
          {/* Copyright */}
          <div className="px-3 pt-3 pb-1 text-[9px] text-[#4A5568] leading-tight">
            &copy; {new Date().getFullYear()}<br /><a href="mailto:msayyes@gmail.com" className="hover:text-[#8A9AB5] transition-colors">msayyes@gmail.com</a>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-h-screen flex flex-col overflow-y-auto">
        {/* Title Bar */}
        <TitleBar toolId={activeTool} toolLabel={activeToolLabel} onHome={handleHome} />

        {/* Tool Content */}
        <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6">
          {activeTool === 'extractor' && <ContainerExtractor />}
          {activeTool === 'comparador' && <ContainerComparator />}
          {activeTool === 'tablas' && <PdfColumnSeparator />}
          {activeTool === 'ocr' && <OcrReader />}
          {activeTool === 'editor' && <BaplieEditor />}
          {activeTool === 'splitter' && <BaplieSplitter />}
          {activeTool === 'dummies' && <DummiesApp />}
        </div>
      </main>

      {/* ChatBot floating button */}
      <button onClick={() => setChatOpen(!chatOpen)} className="fixed bottom-5 right-5 z-50 w-12 h-12 rounded-full bg-[#3E7BDE] text-white shadow-lg hover:bg-[#2D6BC9] transition-all duration-200 flex items-center justify-center hover:scale-105 active:scale-95" title="Abrir chat">
        {chatOpen ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
      </button>
      {chatOpen && (
        <div className="fixed bottom-20 right-5 z-50 w-[400px] h-[560px] bg-white border border-[#D8DFE8] rounded-xl shadow-2xl overflow-hidden animate-fade-in-up">
          <div className="bg-[#1A2332] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2"><MessageCircle className="h-4 w-4" /><span className="font-semibold text-sm">Chat MSaYYeS</span></div>
            <button onClick={() => setChatOpen(false)} className="text-white/70 hover:text-white"><X className="h-4 w-4" /></button>
          </div>
          <ChatPanel />
        </div>
      )}
    </div>
  )
}
