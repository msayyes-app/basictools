'use client'

import { useState, useCallback, useMemo } from 'react'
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
} from 'lucide-react'

// Container number regex: 4 letters + 7 digits
const CONTAINER_REGEX = /\b[A-Z]{4}\d{7}\b/gi

function extractContainers(text: string): string[] {
  const matches = text.match(CONTAINER_REGEX)
  if (!matches) return []
  // Deduplicate while preserving order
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

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  const { toast } = useToast()

  const handleCopy = useCallback(async () => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      toast({
        description: `${label || 'Texto'} copiado al portapapeles`,
        duration: 2000,
      })
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast({
        description: 'Error al copiar',
        variant: 'destructive',
        duration: 2000,
      })
    }
  }, [text, label, toast])

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleCopy}
      disabled={!text}
      className="border-[#1C2E52] hover:border-[#60A5FA] hover:text-[#60A5FA] text-[#7A8EB0] bg-[#162040] transition-all duration-200"
    >
      {copied ? <Check className="h-4 w-4 mr-1" /> : <Copy className="h-4 w-4 mr-1" />}
      {copied ? 'Copiado' : 'Copiar'}
    </Button>
  )
}

function ContainerExtractor() {
  const [input, setInput] = useState('')
  const { toast } = useToast()

  const containers = useMemo(() => extractContainers(input), [input])
  const result = containers.join(', ')

  const handleClear = useCallback(() => {
    setInput('')
  }, [])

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

      {input && (
        <Card className="bg-[#0A1128] border-[#1C2E52] shadow-none animate-fade-in-up">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-[#7A8EB0] flex items-center gap-2">
                <Container className="h-4 w-4" />
                Resultado
                {containers.length > 0 && (
                  <Badge variant="secondary" className="bg-[#60A5FA]/10 text-[#60A5FA] border-[#60A5FA]/20 text-xs ml-1">
                    {containers.length} contenedor{containers.length !== 1 ? 'es' : ''}
                  </Badge>
                )}
              </CardTitle>
              <CopyButton text={result} label="Lista de contenedores" />
            </div>
          </CardHeader>
          <CardContent>
            {containers.length > 0 ? (
              <div className="bg-[#0F1A36] border border-[#1C2E52] rounded-md p-4 font-mono text-sm text-[#60A5FA] break-all leading-relaxed select-all">
                {result}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-[#4A5E80] text-sm py-4 justify-center">
                <AlertCircle className="h-4 w-4" />
                No se encontraron numeros de contenedor en el texto
              </div>
            )}
          </CardContent>
        </Card>
      )}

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

function ContainerComparator() {
  const [listA, setListA] = useState('')
  const [listB, setListB] = useState('')
  const { toast } = useToast()

  const containersA = useMemo(() => extractContainers(listA), [listA])
  const containersB = useMemo(() => extractContainers(listB), [listB])

  const setA = useMemo(() => new Set(containersA), [containersA])
  const setB = useMemo(() => new Set(containersB), [containersB])

  const matches = useMemo(() => containersA.filter(c => setB.has(c)), [containersA, setB])
  const onlyInA = useMemo(() => containersA.filter(c => !setB.has(c)), [containersA, setB])
  const onlyInB = useMemo(() => containersB.filter(c => !setA.has(c)), [containersB, setA])

  const hasComparison = listA.trim() && listB.trim()

  const matchesText = matches.join(', ')
  const onlyInAText = onlyInA.join(', ')
  const onlyInBText = onlyInB.join(', ')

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

      {/* Results */}
      {hasComparison && (
        <div className="space-y-4 animate-fade-in-up">
          {/* Summary stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#0A1128] border border-[#1C2E52] rounded-lg p-3 text-center">
              <div className="text-2xl font-bold font-mono text-[#60A5FA]">{containersA.length}</div>
              <div className="text-xs text-[#4A5E80] mt-1">Lista A</div>
            </div>
            <div className="bg-[#0A1128] border border-[#1C2E52] rounded-lg p-3 text-center">
              <div className="text-2xl font-bold font-mono text-[#8B5CF6]">{containersB.length}</div>
              <div className="text-xs text-[#4A5E80] mt-1">Lista B</div>
            </div>
            <div className="bg-[#0A1128] border border-[#00E5FF]/20 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold font-mono text-[#00E5FF]">{matches.length}</div>
              <div className="text-xs text-[#4A5E80] mt-1">Coincidencias</div>
            </div>
            <div className="bg-[#0A1128] border border-[#FF4444]/20 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold font-mono text-[#FF4444]">{onlyInA.length + onlyInB.length}</div>
              <div className="text-xs text-[#4A5E80] mt-1">Diferencias</div>
            </div>
          </div>

          {/* Matches */}
          <Card className="bg-[#0A1128] border-[#00E5FF]/20 shadow-none">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#00E5FF]" />
                  <span className="text-[#00E5FF]">Coincidencias</span>
                  <Badge variant="secondary" className="bg-[#00E5FF]/10 text-[#00E5FF] border-[#00E5FF]/20 text-xs">
                    {matches.length}
                  </Badge>
                </CardTitle>
                <CopyButton text={matchesText} label="Coincidencias" />
              </div>
            </CardHeader>
            <CardContent>
              {matches.length > 0 ? (
                <div className="bg-[#0F1A36] border border-[#00E5FF]/10 rounded-md p-4 font-mono text-sm text-[#00E5FF] break-all leading-relaxed select-all">
                  {matchesText}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-[#4A5E80] text-sm py-3 justify-center">
                  <XCircle className="h-4 w-4" />
                  No hay coincidencias entre las dos listas
                </div>
              )}
            </CardContent>
          </Card>

          {/* Only in A */}
          <Card className="bg-[#0A1128] border-[#3B82F6]/20 shadow-none">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <ArrowRight className="h-4 w-4 text-[#60A5FA]" />
                  <span className="text-[#60A5FA]">Solo en Lista A</span>
                  <Badge variant="secondary" className="bg-[#3B82F6]/10 text-[#60A5FA] border-[#3B82F6]/20 text-xs">
                    {onlyInA.length}
                  </Badge>
                </CardTitle>
                <CopyButton text={onlyInAText} label="Solo en A" />
              </div>
            </CardHeader>
            <CardContent>
              {onlyInA.length > 0 ? (
                <div className="bg-[#0F1A36] border border-[#3B82F6]/10 rounded-md p-4 font-mono text-sm text-[#60A5FA] break-all leading-relaxed select-all">
                  {onlyInAText}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-[#4A5E80] text-sm py-3 justify-center">
                  <CheckCircle2 className="h-4 w-4" />
                  Todos los contenedores de A estan en B
                </div>
              )}
            </CardContent>
          </Card>

          {/* Only in B */}
          <Card className="bg-[#0A1128] border-[#8B5CF6]/20 shadow-none">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <ArrowRight className="h-4 w-4 text-[#8B5CF6] rotate-180" />
                  <span className="text-[#8B5CF6]">Solo en Lista B</span>
                  <Badge variant="secondary" className="bg-[#8B5CF6]/10 text-[#8B5CF6] border-[#8B5CF6]/20 text-xs">
                    {onlyInB.length}
                  </Badge>
                </CardTitle>
                <CopyButton text={onlyInBText} label="Solo en B" />
              </div>
            </CardHeader>
            <CardContent>
              {onlyInB.length > 0 ? (
                <div className="bg-[#0F1A36] border border-[#8B5CF6]/10 rounded-md p-4 font-mono text-sm text-[#8B5CF6] break-all leading-relaxed select-all">
                  {onlyInBText}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-[#4A5E80] text-sm py-3 justify-center">
                  <CheckCircle2 className="h-4 w-4" />
                  Todos los contenedores de B estan en A
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Info hint */}
      <div className="flex items-start gap-2 text-xs text-[#4A5E80] bg-[#0F1A36] border border-[#1C2E52] rounded-md p-3">
        <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
        <div>
          Puedes pegar las listas en cualquier formato: separados por comas, saltos de linea, espacios, o dentro de un texto. La herramienta extraera automaticamente los numeros de contenedor y eliminara duplicados.
        </div>
      </div>
    </div>
  )
}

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
