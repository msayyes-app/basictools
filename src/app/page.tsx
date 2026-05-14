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
} from 'lucide-react'

// Container number regex: 4 letters + 7 digits
const CONTAINER_REGEX = /\b[A-Z]{4}\d{7}\b/gi

function extractContainers(text: string): string[] {
  const matches = text.match(CONTAINER_REGEX)
  if (!matches) return []
  const seen = new Set<string>()
  const unique: string[] = []
  for (const m of matches) {
    const upper = m.toUpperCase()
    if (!seen.has(upper)) {
      seen.add(upper)
      unique.push(upper)
    }
  }
  return unique
}

/** Sort containers alphanumerically */
function sortContainers(containers: string[]): string[] {
  return [...containers].sort((a, b) => a.localeCompare(b))
}

type FormatMode = 'comma' | 'list'

function formatContainers(containers: string[], mode: FormatMode): string {
  const sorted = sortContainers(containers)
  return mode === 'comma' ? sorted.join(',') : sorted.join('\n')
}

/* ── Global Format Toggle ── */
function FormatToggle({ mode, onChange }: { mode: FormatMode; onChange: (m: FormatMode) => void }) {
  return (
    <div className="flex bg-[#0F1A36] border border-[#1C2E52] rounded-md overflow-hidden">
      <button
        onClick={() => onChange('comma')}
        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all ${
          mode === 'comma'
            ? 'bg-[#162040] text-[#60A5FA] border-r border-[#1C2E52]'
            : 'text-[#4A5E80] hover:text-[#7A8EB0]'
        }`}
      >
        <Type className="h-3.5 w-3.5" />
        Comas
      </button>
      <button
        onClick={() => onChange('list')}
        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all ${
          mode === 'list'
            ? 'bg-[#162040] text-[#60A5FA]'
            : 'text-[#4A5E80] hover:text-[#7A8EB0]'
        }`}
      >
        <List className="h-3.5 w-3.5" />
        Lista
      </button>
    </div>
  )
}

/* ── Single Copy Button (uses global format) ── */
function CopyButton({ containers, formatMode, label }: { containers: string[]; formatMode: FormatMode; label?: string }) {
  const [copied, setCopied] = useState(false)
  const { toast } = useToast()

  const handleCopy = useCallback(async () => {
    if (!containers.length) return
    const text = formatContainers(containers, formatMode)
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      const modeLabel = formatMode === 'comma' ? 'comas' : 'lista'
      toast({
        description: `${label || 'Contenedores'} copiados (${modeLabel})`,
        duration: 2000,
      })
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast({ description: 'Error al copiar', variant: 'destructive', duration: 2000 })
    }
  }, [containers, formatMode, label, toast])

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleCopy}
      disabled={!containers.length}
      className="border-[#1C2E52] hover:border-[#60A5FA] hover:text-[#60A5FA] text-[#7A8EB0] bg-[#162040] transition-all duration-200 text-xs h-7"
    >
      {copied ? <Check className="h-3 w-3 mr-1" /> : <Copy className="h-3 w-3 mr-1" />}
      {copied ? 'Copiado' : 'Copiar'}
    </Button>
  )
}

/* ── Clickable & Expandable Stat Box ── */
function CopyableStatBox({
  containers,
  label,
  color,
  borderColor,
  formatMode,
}: {
  containers: string[]
  label: string
  color: string
  borderColor: string
  formatMode: FormatMode
}) {
  const [copied, setCopied] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const { toast } = useToast()

  const sorted = useMemo(() => sortContainers(containers), [containers])
  const displayText = formatMode === 'comma' ? sorted.join(',') : sorted.join('\n')

  const handleClick = useCallback(async () => {
    if (!containers.length) return
    // Copy
    const text = formatContainers(containers, formatMode)
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      const modeLabel = formatMode === 'comma' ? 'comas' : 'lista'
      toast({ description: `${label} copiados (${modeLabel})`, duration: 2000 })
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast({ description: 'Error al copiar', variant: 'destructive', duration: 2000 })
    }
    // Toggle expand
    setExpanded(prev => !prev)
  }, [containers, label, formatMode, toast])

  return (
    <div className={`bg-[#0A1128] border ${borderColor} rounded-lg transition-all duration-200 ${containers.length > 0 ? '' : 'opacity-50'}`}>
      <button
        onClick={handleClick}
        className={`w-full p-3 text-center cursor-pointer transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] group relative ${
          containers.length > 0 ? '' : 'cursor-default'
        }`}
        disabled={containers.length === 0}
        title={
          containers.length > 0
            ? `Clic para copiar y ver ${containers.length} contenedores`
            : 'Sin contenedores'
        }
      >
        <div className={`text-2xl font-bold font-mono ${color} transition-all`}>
          {copied ? <Check className="h-5 w-5 mx-auto" /> : containers.length}
        </div>
        <div className="text-xs text-[#4A5E80] mt-1 flex items-center justify-center gap-1">
          {label}
          {containers.length > 0 && (
            expanded
              ? <ChevronUp className="h-3 w-3 text-[#4A5E80]" />
              : <ChevronDown className="h-3 w-3 text-[#4A5E80]" />
          )}
        </div>
        {containers.length > 0 && !expanded && (
          <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Copy className="h-3 w-3 text-[#4A5E80]" />
          </div>
        )}
      </button>
      {/* Expanded list */}
      {expanded && containers.length > 0 && (
        <div className="px-3 pb-3 animate-fade-in-up">
          <div
            className={`bg-[#0F1A36] border ${borderColor} rounded-md p-3 font-mono text-xs ${color} break-all leading-relaxed select-all max-h-40 overflow-y-auto ${
              formatMode === 'list' ? 'whitespace-pre' : ''
            }`}
          >
            {displayText}
          </div>
        </div>
      )}
    </div>
  )
}

/* ── Result Box ── */
function ResultBox({
  containers,
  title,
  icon,
  color,
  borderColor,
  bgColor,
  emptyMessage,
  emptyIcon: EmptyIcon,
  formatMode,
}: {
  containers: string[]
  title: string
  icon: React.ReactNode
  color: string
  borderColor: string
  bgColor: string
  emptyMessage: string
  emptyIcon: React.ElementType
  formatMode: FormatMode
}) {
  const sorted = useMemo(() => sortContainers(containers), [containers])
  const displayText = formatMode === 'comma' ? sorted.join(',') : sorted.join('\n')

  return (
    <Card className={`bg-[#0A1128] ${borderColor} shadow-none`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            {icon}
            <span className={color}>{title}</span>
            <Badge variant="secondary" className={`${bgColor} ${color} ${borderColor} text-xs`}>
              {containers.length}
            </Badge>
          </CardTitle>
          <CopyButton containers={containers} formatMode={formatMode} label={title} />
        </div>
      </CardHeader>
      <CardContent>
        {containers.length > 0 ? (
          <div
            className={`bg-[#0F1A36] border ${borderColor} rounded-md p-4 font-mono text-sm ${color} break-all leading-relaxed select-all ${
              formatMode === 'list' ? 'whitespace-pre' : ''
            }`}
          >
            {displayText}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-[#4A5E80] text-sm py-3 justify-center">
            <EmptyIcon className="h-4 w-4" />
            {emptyMessage}
          </div>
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
    if (input.length > prevInputLength.current + 5 && containers.length > 0) {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    prevInputLength.current = input.length
  }, [input, containers.length])

  const handleClear = useCallback(() => setInput(''), [])

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-full bg-[#60A5FA]/10 flex items-center justify-center">
          <Search className="h-5 w-5 text-[#60A5FA]" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-[#E0E8F5]">Extractor de Contenedores</h2>
          <p className="text-sm text-[#7A8EB0]">
            Pega un texto y extrae automaticamente los numeros de contenedor (4 letras + 7 digitos)
          </p>
        </div>
      </div>

      {/* Results ABOVE input */}
      {input && containers.length > 0 && (
        <div ref={resultsRef} className="animate-fade-in-up">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Container className="h-4 w-4 text-[#7A8EB0]" />
              <span className="text-sm font-semibold text-[#7A8EB0]">Resultado</span>
              <Badge variant="secondary" className="bg-[#60A5FA]/10 text-[#60A5FA] border-[#60A5FA]/20 text-xs ml-1">
                {containers.length} contenedor{containers.length !== 1 ? 'es' : ''}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <FormatToggle mode={formatMode} onChange={setFormatMode} />
              <CopyButton containers={containers} formatMode={formatMode} label="Contenedores" />
            </div>
          </div>
          <Card className="bg-[#0A1128] border-[#1C2E52] shadow-none">
            <CardContent className="pt-4">
              <div
                className={`bg-[#0F1A36] border border-[#1C2E52] rounded-md p-4 font-mono text-sm text-[#60A5FA] break-all leading-relaxed select-all ${
                  formatMode === 'list' ? 'whitespace-pre' : ''
                }`}
              >
                {formatContainers(containers, formatMode)}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {input && containers.length === 0 && (
        <div className="flex items-center gap-2 text-[#4A5E80] text-sm py-4 justify-center bg-[#0A1128] border border-[#1C2E52] rounded-lg animate-fade-in-up">
          <AlertCircle className="h-4 w-4" />
          No se encontraron numeros de contenedor en el texto
        </div>
      )}

      <Card className="bg-[#0A1128] border-[#1C2E52] shadow-none">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-[#7A8EB0] flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Texto de entrada
            </CardTitle>
            {input && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClear}
                className="text-[#4A5E80] hover:text-[#FF4444] hover:bg-transparent h-7 text-xs"
              >
                <Eraser className="h-3 w-3 mr-1" />
                Limpiar
              </Button>
            )}
          </div>
          <CardDescription className="text-xs text-[#4A5E80]">
            Pega aqui cualquier texto que contenga numeros de contenedor. Se detectaran automaticamente los patrones de 4 letras seguidas de 7 digitos (ej: MSKU1234567).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pega aqui tu texto con numeros de contenedor...&#10;&#10;Ejemplo: Los contenedores MSKU1234567, TRLU7654321 y CSLO9876543 estan listos para embarque."
            className="min-h-[180px] bg-[#0F1A36] border-[#1C2E52] text-[#E0E8F5] placeholder:text-[#4A5E80] font-mono text-sm focus:border-[#60A5FA] focus:ring-[#60A5FA]/20 resize-y"
          />
        </CardContent>
      </Card>

      {/* Info hint */}
      <div className="flex items-start gap-2 text-xs text-[#4A5E80] bg-[#0F1A36] border border-[#1C2E52] rounded-md p-3">
        <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-[#7A8EB0]">Formato ISO 6346:</span> Los numeros de contenedor siguen el patron de 4 letras (codigo del propietario + categoria) seguidas de 7 digitos (6 de serie + 1 digito de control). Ejemplo: <span className="font-mono text-[#60A5FA]">MSKU1234567</span>
        </div>
      </div>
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
    if ((aPasted || bPasted) && hasComparison) {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    prevALength.current = listA.length
    prevBLength.current = listB.length
  }, [listA, listB, hasComparison])

  const handleClear = useCallback(() => {
    setListA('')
    setListB('')
  }, [])

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-full bg-[#60A5FA]/10 flex items-center justify-center">
          <ArrowLeftRight className="h-5 w-5 text-[#60A5FA]" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-[#E0E8F5]">Comparador de Contenedores</h2>
          <p className="text-sm text-[#7A8EB0]">
            Compara dos listas y detecta coincidencias y diferencias
          </p>
        </div>
      </div>

      {/* Results ABOVE the input lists */}
      {hasComparison && (
        <div ref={resultsRef} className="space-y-4 animate-fade-in-up">
          {/* Global format toggle at top */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#7A8EB0]">Formato de copia</span>
            <FormatToggle mode={formatMode} onChange={setFormatMode} />
          </div>

          {/* Summary stats - clickable to copy & expand */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <CopyableStatBox
              containers={containersA}
              label="Lista A"
              color="text-[#60A5FA]"
              borderColor="border-[#1C2E52]"
              formatMode={formatMode}
            />
            <CopyableStatBox
              containers={containersB}
              label="Lista B"
              color="text-[#8B5CF6]"
              borderColor="border-[#1C2E52]"
              formatMode={formatMode}
            />
            <CopyableStatBox
              containers={matches}
              label="Coincidencias"
              color="text-[#00E5FF]"
              borderColor="border-[#00E5FF]/20"
              formatMode={formatMode}
            />
            <CopyableStatBox
              containers={[...onlyInA, ...onlyInB]}
              label="Diferencias"
              color="text-[#FF4444]"
              borderColor="border-[#FF4444]/20"
              formatMode={formatMode}
            />
          </div>

          {/* Matches */}
          <ResultBox
            containers={matches}
            title="Coincidencias"
            icon={<CheckCircle2 className="h-4 w-4 text-[#00E5FF]" />}
            color="text-[#00E5FF]"
            borderColor="border-[#00E5FF]/20"
            bgColor="bg-[#00E5FF]/10"
            emptyMessage="No hay coincidencias entre las dos listas"
            emptyIcon={XCircle}
            formatMode={formatMode}
          />

          {/* Only in A */}
          <ResultBox
            containers={onlyInA}
            title="Solo en Lista A"
            icon={<ArrowRight className="h-4 w-4 text-[#60A5FA]" />}
            color="text-[#60A5FA]"
            borderColor="border-[#3B82F6]/20"
            bgColor="bg-[#3B82F6]/10"
            emptyMessage="Todos los contenedores de A estan en B"
            emptyIcon={CheckCircle2}
            formatMode={formatMode}
          />

          {/* Only in B */}
          <ResultBox
            containers={onlyInB}
            title="Solo en Lista B"
            icon={<ArrowRight className="h-4 w-4 text-[#8B5CF6] rotate-180" />}
            color="text-[#8B5CF6]"
            borderColor="border-[#8B5CF6]/20"
            bgColor="bg-[#8B5CF6]/10"
            emptyMessage="Todos los contenedores de B estan en A"
            emptyIcon={CheckCircle2}
            formatMode={formatMode}
          />
        </div>
      )}

      {/* Input lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* List A */}
        <Card className="bg-[#0A1128] border-[#1C2E52] shadow-none">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-[#7A8EB0] flex items-center gap-2">
                <span className="w-5 h-5 rounded bg-[#3B82F6]/20 text-[#60A5FA] text-xs font-bold flex items-center justify-center">A</span>
                Lista A
                {containersA.length > 0 && (
                  <Badge variant="secondary" className="bg-[#3B82F6]/10 text-[#60A5FA] border-[#3B82F6]/20 text-xs">
                    {containersA.length}
                  </Badge>
                )}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <Textarea
              value={listA}
              onChange={(e) => setListA(e.target.value)}
              placeholder="Pega la primera lista de contenedores...&#10;&#10;Puedes pegar numeros separados por comas, saltos de linea, o cualquier texto que contenga numeros de contenedor."
              className="min-h-[160px] bg-[#0F1A36] border-[#1C2E52] text-[#E0E8F5] placeholder:text-[#4A5E80] font-mono text-sm focus:border-[#60A5FA] focus:ring-[#60A5FA]/20 resize-y"
            />
          </CardContent>
        </Card>

        {/* List B */}
        <Card className="bg-[#0A1128] border-[#1C2E52] shadow-none">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-[#7A8EB0] flex items-center gap-2">
                <span className="w-5 h-5 rounded bg-[#8B5CF6]/20 text-[#8B5FA5] text-xs font-bold flex items-center justify-center">B</span>
                Lista B
                {containersB.length > 0 && (
                  <Badge variant="secondary" className="bg-[#8B5CF6]/10 text-[#8B5FA5] border-[#8B5CF6]/20 text-xs">
                    {containersB.length}
                  </Badge>
                )}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <Textarea
              value={listB}
              onChange={(e) => setListB(e.target.value)}
              placeholder="Pega la segunda lista de contenedores...&#10;&#10;Puedes pegar numeros separados por comas, saltos de linea, o cualquier texto que contenga numeros de contenedor."
              className="min-h-[160px] bg-[#0F1A36] border-[#1C2E52] text-[#E0E8F5] placeholder:text-[#4A5E80] font-mono text-sm focus:border-[#60A5FA] focus:ring-[#60A5FA]/20 resize-y"
            />
          </CardContent>
        </Card>
      </div>

      {hasComparison && (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="text-[#4A5E80] hover:text-[#FF4444] hover:bg-transparent text-xs"
          >
            <Eraser className="h-3 w-3 mr-1" />
            Limpiar ambas listas
          </Button>
        </div>
      )}

      {/* Info hint */}
      <div className="flex items-start gap-2 text-xs text-[#4A5E80] bg-[#0F1A36] border border-[#1C2E52] rounded-md p-3">
        <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
        <div>
          Haz clic en los cuadros de totales para copiar y ver el listado ordenado. Selecciona el formato de copia arriba. Puedes pegar las listas en cualquier formato.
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
      {/* Background orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="bg-blur-orb-1" style={{ top: '-10%', left: '-8%' }} />
        <div className="bg-blur-orb-2" style={{ bottom: '-5%', right: '-5%' }} />
      </div>

      {/* Header */}
      <header className="relative z-10 bg-[#0A1128] border-b border-[#1C2E52] px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="logo-gradient text-lg font-black tracking-tight">MSaYYeS</span>
            <Separator orientation="vertical" className="h-6 bg-[#1C2E52]" />
            <h1 className="text-lg font-extrabold tracking-tight">
              <span className="title-red">B</span>asic <span className="title-red">T</span>ools
            </h1>
          </div>
          <div className="text-xs text-[#4A5E80] hidden sm:block">
            Herramientas de contenedor
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 flex-1 max-w-4xl mx-auto w-full px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-[#0A1128] border border-[#1C2E52] w-full grid grid-cols-2 mb-6 h-11">
            <TabsTrigger
              value="extractor"
              className="data-[state=active]:bg-[#162040] data-[state=active]:text-[#60A5FA] data-[state=active]:border-[#60A5FA]/30 text-[#7A8EB0] border border-transparent rounded-md transition-all duration-200 text-sm font-semibold gap-2"
            >
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Extractor</span>
              <span className="sm:hidden">Extraer</span>
            </TabsTrigger>
            <TabsTrigger
              value="comparator"
              className="data-[state=active]:bg-[#162040] data-[state=active]:text-[#60A5FA] data-[state=active]:border-[#60A5FA]/30 text-[#7A8EB0] border border-transparent rounded-md transition-all duration-200 text-sm font-semibold gap-2"
            >
              <ArrowLeftRight className="h-4 w-4" />
              <span className="hidden sm:inline">Comparador</span>
              <span className="sm:hidden">Comparar</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="extractor" className="mt-0">
            <ContainerExtractor />
          </TabsContent>

          <TabsContent value="comparator" className="mt-0">
            <ContainerComparator />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="relative z-10 text-center py-4 text-xs text-[#4A5E80] border-t border-[#1C2E52]">
        &copy; 2026 MSaYYeS Basic Tools &mdash; Todos los derechos reservados
      </footer>
    </div>
  )
}
