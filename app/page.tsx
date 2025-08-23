"use client"

import { useState, type ChangeEvent } from "react"
import Image from "next/image"
import { FileText, Download, Copy, Check } from "lucide-react"

import Button from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"

interface ClientData {
  cliente: string
  ruaNumero: string
  bairro: string
  referencia: string
  ppoe: string
  codServico: string
  sinalHst: string
  rxMediaValue: number
  isAllZeroSignal: boolean
  isThirdFourthZeroSignal: boolean
  hasZeroSignal: boolean
  hasThirdFourthZero: boolean
}

export default function Home() {
  const [inputText, setInputText] = useState<string>("")
  const [outputText, setOutputText] = useState<string>("")
  const [fileName, setFileName] = useState<string>("")
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)
  const [statusText, setStatusText] = useState<string>("")
  const [processedInitialData, setProcessedInitialData] = useState<ClientData[]>([])
  const { toast } = useToast()

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setFileName(file.name)
      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target?.result as string
        setInputText(content)
      }
      reader.readAsText(file)
    } else {
      setInputText("")
      setFileName("")
    }
  }

  const parseSignalValue = (value: string): number => {
    return Number.parseFloat(value.replace(",", ".")) || 0
  }

  const detectFileFormat = (text: string): "original" | "topsapp" => {
    // Check for TOPSAPP format indicators
    if (
      text.includes("TOPSAPP SISTEMAS") ||
      text.includes("RELATORIO DE NIVEL DE SINAL") ||
      text.includes("RX MEDIA TX MEDIA RX POWER  TX POWER")
    ) {
      return "topsapp"
    }
    return "original"
  }

  const parseTopsappFormat = (text: string): ClientData[] => {
    const lines = text.split("\n")
    const clientsData: ClientData[] = []

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim()

      if (line.match(/^\d{2}\/\d{2}\/\d{4}/)) {
        const dateMatch = line.match(/^(\d{2}\/\d{2}\/\d{4})\s+(\d+)\s+(.+)/)
        if (!dateMatch) continue

        const data = dateMatch[1]
        const servico = dateMatch[2]
        const restOfLine = dateMatch[3]

        const emailMatch = restOfLine.match(/^(.+?)\s+(\S+@\S*)\s+/)
        let cliente = ""
        let ppoe = ""

        if (emailMatch) {
          cliente = emailMatch[1].trim()
          ppoe = emailMatch[2].trim()
        }

        const signalMatch = line.match(/-?\d+,\d+\s+-?\d+,\d+\s+-?\d+,\d+\s+-?\d+,\d+/)
        let rxMedia = "0,00",
          txMedia = "0,00",
          rxPower = "0,00",
          txPower = "0,00"

        if (signalMatch) {
          const signalValues = signalMatch[0].trim().split(/\s+/)
          if (signalValues.length >= 4) {
            rxMedia = signalValues[0] || "0,00"
            txMedia = signalValues[1] || "0,00"
            rxPower = signalValues[2] || "0,00"
            txPower = signalValues[3] || "0,00"
          }
        }

        const incompleteDomainRegex =
          /@$|@i$|@im$|@imi$|@imic$|@imicr$|@imicro$|@imicro\.$|@imicro\.c$|@imicro\.co$|@imicro\.com$|@imicro\.com\.$|@imicro\.com\.b$/
        if (ppoe.match(incompleteDomainRegex)) {
          ppoe = ppoe.replace(incompleteDomainRegex, "@imicro.com.br")
        }

        let ruaNumero = "",
          referencia = "",
          bairro = ""

        if (i + 1 < lines.length) {
          const addressLine = lines[i + 1].trim()
          const addressParts = addressLine.split(/\s{2,}/)

          if (addressParts.length >= 4) {
            const street = addressParts[0].trim()
            const number = addressParts[1].trim()
            const reference = addressParts[2].trim()
            const neighborhood = addressParts[3].trim()

            ruaNumero = `${street}-${number}`
            referencia = reference
            bairro = neighborhood
          } else if (addressParts.length === 3) {
            const streetPart = addressParts[0].trim()
            const reference = addressParts[1].trim()
            const neighborhood = addressParts[2].trim()

            const streetMatch = streetPart.match(/^(.+?)\s+(\d+)(.*)$/)
            if (streetMatch) {
              const street = streetMatch[1].trim()
              const number = streetMatch[2]
              const additional = streetMatch[3].trim()
              ruaNumero = `${street}-${number}${additional ? " " + additional : ""}`
            } else {
              ruaNumero = streetPart
            }

            referencia = reference
            bairro = neighborhood
          }
        }

        if (referencia) {
          referencia = referencia
            .replace(/\s+/g, " ")
            .replace(/[^\w\s-]/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .toUpperCase()

          const addressNumber = ruaNumero.match(/-(\d+)/)?.[1]
          if (addressNumber && referencia.endsWith(addressNumber)) {
            referencia = referencia.replace(new RegExp(`\\s*${addressNumber}$`), "").trim()
          }
        }

        if (!referencia || referencia === "") {
          referencia = ""
        }

        const sinalHst = `${rxMedia}|${txMedia}|${rxPower}|${txPower}`
        const rxMediaValue = parseSignalValue(rxMedia)
        const rxPowerValue = parseSignalValue(rxPower)
        const txPowerValue = parseSignalValue(txPower)

        const isAllZeroSignal = sinalHst === "0,00|0,00|0,00|0,00"
        const isThirdFourthZeroSignal = rxPowerValue === 0 && txPowerValue === 0 && !isAllZeroSignal

        clientsData.push({
          cliente,
          ruaNumero,
          bairro,
          referencia,
          ppoe,
          codServico: servico,
          sinalHst,
          rxMediaValue,
          isAllZeroSignal,
          isThirdFourthZeroSignal,
          hasZeroSignal: false,
          hasThirdFourthZero: false,
        })
      }
    }

    return clientsData.sort((a, b) => a.rxMediaValue - b.rxMediaValue)
  }

  const parseOriginalFormat = (): ClientData[] => {
    if (!inputText) {
      return []
    }

    const lines = inputText.split("\n")
    const clientsData: ClientData[] = []
    let i = 0

    while (i < lines.length && !lines[i].match(/^\d{2}\/\d{2}\/\d{4}/)) {
      i++
    }

    while (i < lines.length) {
      const line1 = lines[i]
      const line2 = lines[i + 1]

      if (line1.match(/^\d{2}\/\d{2}\/\d{4}/)) {
        const parts1 = line1.split(/\t+/).map((p) => p.trim())
        const parts2 = line2 ? line2.split(/\t+/).map((p) => p.trim()) : []

        const cliente = parts1[2] || ""
        let ppoe = parts1[3] || ""

        const incompleteDomainRegex =
          /@$|@i$|@im$|@imi$|@imic$|@imicr$|@imicro$|@imicro\.$|@imicro\.c$|@imicro\.co$|@imicro\.com$|@imicro\.com\.$|@imicro\.com\.b$/
        if (ppoe.match(incompleteDomainRegex)) {
          ppoe = ppoe.replace(incompleteDomainRegex, "@imicro.com.br")
        }

        const codServico = parts1[1] || ""
        const rxMedia = parts1[5] || "0,00"
        const txMedia = parts1[6] || "0,00"
        const rxPower = parts1[7] || "0,00"
        const txPower = parts1[8] || "0,00"

        let rua = ""
        let numero = ""
        let referencia = ""
        let bairro = ""

        if (parts2.length >= 4) {
          rua = parts2[0]
          numero = parts2[1]
          referencia = parts2[2]
          bairro = parts2[3]
        } else if (parts2.length === 3) {
          rua = parts2[0]
          numero = parts2[1]
          referencia = parts2[2]
        } else if (parts2.length === 2) {
          rua = parts2[0]
          numero = parts2[1]
        } else if (parts2.length === 1) {
          rua = parts2[0]
        }

        if (referencia === "") {
          referencia = "A"
        }

        const sinalHst = `${rxMedia}|${txMedia}|${rxPower}|${txPower}`
        const rxMediaValue = parseSignalValue(rxMedia)
        const rxPowerValue = parseSignalValue(rxPower)
        const txPowerValue = parseSignalValue(txPower)

        const isAllZeroSignal = sinalHst === "0,00|0,00|0,00|0,00"
        const isThirdFourthZeroSignal = rxPowerValue === 0 && txPowerValue === 0 && !isAllZeroSignal

        clientsData.push({
          cliente,
          ruaNumero: `${rua}-${numero}`,
          bairro,
          referencia,
          ppoe,
          codServico,
          sinalHst,
          rxMediaValue,
          isAllZeroSignal,
          isThirdFourthZeroSignal,
          hasZeroSignal: false,
          hasThirdFourthZero: false,
        })
      }
      i += 2

      if (lines[i] && (lines[i].includes("CLIENTES NA PORTA") || lines[i].includes("TOTAL DE CLIENTES"))) {
        break
      }
    }

    return clientsData.sort((a, b) => a.rxMediaValue - b.rxMediaValue)
  }

  const processInitialData = (): ClientData[] => {
    if (!inputText) {
      return []
    }

    const format = detectFileFormat(inputText)

    if (format === "topsapp") {
      return parseTopsappFormat(inputText)
    } else {
      return parseOriginalFormat()
    }
  }

  const processCompleteData = () => {
    if (!statusText.trim()) {
      toast({
        title: "Erro",
        description: "Por favor, cole a lista de status primeiro.",
        variant: "destructive",
      })
      return
    }

    if (processedInitialData.length === 0) {
      toast({
        title: "Erro",
        description: "Dados iniciais não encontrados. Processe os dados primeiro.",
        variant: "destructive",
      })
      return
    }

    const statusLines = statusText.split("\n")
    const statusMap = new Map<string, string>()

    statusLines.forEach((line) => {
      const trimmedLine = line.trim()
      if (
        trimmedLine.includes("LINK LOSS") ||
        trimmedLine.includes("ON LINE") ||
        trimmedLine.includes("OFF LINE") ||
        trimmedLine.includes("DYINGGASP")
      ) {
        const parts = trimmedLine.split(/\s+/)
        let status = ""
        let ppoe = ""

        if (trimmedLine.includes("LINK LOSS")) {
          status = "LINK LOSS"
          ppoe = parts[2]
        } else if (trimmedLine.includes("OFF LINE")) {
          status = "OFF LINE"
          ppoe = parts[2]
        } else if (trimmedLine.includes("ON LINE")) {
          status = "ON LINE"
          ppoe = parts[2]
        } else if (trimmedLine.includes("DYINGGASP")) {
          status = "DYINGGASP"
          ppoe = parts[2]
        }

        if (ppoe) {
          statusMap.set(ppoe, status)
        }
      }
    })

    const processedClients = processedInitialData.map((client) => {
      const status = statusMap.get(client.ppoe)
      let updatedSinalHst = client.sinalHst

      if (status === "LINK LOSS" || status === "OFF LINE" || status === "DYINGGASP") {
        const sinalParts = client.sinalHst.split("|")
        if (sinalParts.length >= 4) {
          updatedSinalHst = `${sinalParts[0]}|${sinalParts[1]}|0,00|0,00`
        }
      }

      return {
        ...client,
        sinalHst: updatedSinalHst,
        rxMediaValue: parseSignalValue(updatedSinalHst.split("|")[0] || "0"),
        hasZeroSignal: updatedSinalHst === "0,00|0,00|0,00|0,00",
        hasThirdFourthZero: updatedSinalHst.endsWith("|0,00|0,00") && !updatedSinalHst.startsWith("0,00|0,00"),
      }
    })

    processedClients.sort((a, b) => a.rxMediaValue - b.rxMediaValue)

    const finalOutput: string[] = []
    processedClients.forEach((client, index) => {
      finalOutput.push(`CLIENTE: ${client.cliente}`)
      finalOutput.push(client.ruaNumero)
      finalOutput.push(`BAIRRO:${client.bairro}`)
      if (client.referencia && client.referencia.trim() !== "") {
        finalOutput.push(`REFERENCIA:${client.referencia}`)
      } else {
        finalOutput.push(`REFERENCIA:`)
      }
      finalOutput.push(``)
      finalOutput.push(`PPOE: ${client.ppoe}`)
      finalOutput.push(`COD/SERVIÇO:${client.codServico}`)
      finalOutput.push(`SINAL HST: ${client.sinalHst}`)
      finalOutput.push(`--------------------------------------`)
    })

    setOutputText(finalOutput.join("\n"))
    setIsModalOpen(false)
    setStatusText("")

    toast({
      title: "Comparação concluída",
      description: "Os dados foram processados com a comparação de status aplicada.",
    })
  }

  const openProcessModal = () => {
    if (!inputText) {
      toast({
        title: "Erro",
        description: "Por favor, carregue um arquivo TXT primeiro.",
        variant: "destructive",
      })
      return
    }

    const initialData = processInitialData()

    if (initialData.length === 0) {
      toast({
        title: "Erro",
        description: "Não foi possível processar os dados do arquivo.",
        variant: "destructive",
      })
      return
    }

    setProcessedInitialData(initialData)

    const initialOutput: string[] = []
    initialData.forEach((client) => {
      initialOutput.push(`CLIENTE: ${client.cliente}`)
      initialOutput.push(client.ruaNumero)
      initialOutput.push(`BAIRRO:${client.bairro}`)
      if (client.referencia && client.referencia.trim() !== "") {
        initialOutput.push(`REFERENCIA:${client.referencia}`)
      } else {
        initialOutput.push(`REFERENCIA:`)
      }
      initialOutput.push(``)
      initialOutput.push(`PPOE: ${client.ppoe}`)
      initialOutput.push(`COD/SERVIÇO:${client.codServico}`)
      initialOutput.push(`SINAL HST: ${client.sinalHst}`)
      initialOutput.push(`--------------------------------------`)
    })

    setOutputText(initialOutput.join("\n"))

    toast({
      description: (
        <div className="flex items-center gap-2">
          <Check className="w-5 h-5 text-green-500" />
          <span>Salvo na memória</span>
        </div>
      ),
    })

    setIsModalOpen(true)
  }

  const downloadOutput = () => {
    const blob = new Blob([outputText], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "saida_convertida_ordenada.txt"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const copyOutput = () => {
    navigator.clipboard.writeText(outputText)
    toast({
      title: "Texto copiado",
      description: "A saída organizada foi copiada para a área de transferência.",
    })
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-950 to-blue-500 py-8 px-4">
      <Card className="w-full max-w-5xl rounded-xl border border-white/20 bg-white/10 shadow-2xl backdrop-blur-lg">
        <CardHeader className="flex flex-col items-center gap-4">
          <Image
            src="/imicro-telecom-new.png"
            alt="Imicro Telecom Logo"
            width={200}
            height={60}
            priority
            className="mb-4"
          />
          <CardTitle className="text-3xl font-extrabold text-white text-center flex items-center gap-3">
            <FileText className="w-8 h-8" />
            Organizador Endereço
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col items-center gap-6">
            <label htmlFor="file-upload" className="sr-only">
              Carregar arquivo TXT
            </label>
            <input
              id="file-upload"
              type="file"
              accept=".txt"
              onChange={handleFileChange}
              className="block text-sm text-white mx-auto
                file:mr-4 file:py-2 file:px-4
                file:rounded-md file:border-0
                file:text-sm file:font-semibold
                file:bg-white/20 file:text-white
                hover:file:bg-white/30 file:transition-colors file:duration-200
                cursor-pointer"
            />
            {fileName && <p className="text-sm text-white/80 text-center">Arquivo selecionado: {fileName}</p>}

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={openProcessModal}
                  className="bg-white/20 hover:bg-white/30 text-white font-bold py-3 px-8 rounded-lg transition-colors duration-200 shadow-md"
                >
                  Processar e Organizar Dados
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl">
                <DialogHeader>
                  <DialogTitle className="text-white text-xl font-semibold">
                    Cole a lista de status (LINK LOSS/ON LINE/OFF LINE/DYINGGASP)
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Textarea
                    value={statusText}
                    onChange={(e) => setStatusText(e.target.value)}
                    rows={15}
                    placeholder="Cole aqui a lista com status LINK LOSS/ON LINE/OFF LINE/DYINGGASP e PPOEs para comparação..."
                    className="w-full font-mono text-sm bg-white/10 border border-white/30 text-white placeholder:text-white/60 focus:border-white/50 focus:ring-white/30"
                  />
                  <div className="flex justify-end gap-4">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsModalOpen(false)
                        setStatusText("")
                      }}
                      className="bg-white/10 border-white/30 text-white hover:bg-white/20 hover:border-white/50"
                    >
                      Cancelar
                    </Button>
                    <Button
                      onClick={processCompleteData}
                      className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                    >
                      Processar Dados
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col">
              <h2 className="text-xl font-semibold text-white mb-3">Conteúdo do Arquivo Original:</h2>
              <Textarea
                value={inputText}
                readOnly
                rows={15}
                placeholder="O conteúdo do arquivo TXT carregado aparecerá aqui..."
                className="w-full font-mono text-sm bg-white/10 border border-white/20 rounded-lg shadow-inner p-4 text-white focus:ring-white/50 focus:border-white/50 transition-all duration-200 placeholder:text-white/60"
              />
            </div>
            <div className="flex flex-col">
              <h2 className="text-xl font-semibold text-white mb-3">Resultado Final:</h2>
              <Textarea
                value={outputText}
                readOnly
                rows={15}
                placeholder="O resultado processado com status comparados aparecerá aqui..."
                className="w-full font-mono text-sm bg-white/10 border border-white/20 rounded-lg shadow-inner p-4 text-white focus:ring-white/50 focus:border-white/50 transition-all duration-200 placeholder:text-white/60"
              />
              {outputText && (
                <div className="flex justify-end gap-4 mt-4">
                  <Button
                    onClick={downloadOutput}
                    className="bg-white/20 hover:bg-white/30 text-white font-bold py-2 px-6 rounded-lg transition-colors duration-200 shadow-md flex items-center gap-2"
                  >
                    <Download className="w-5 h-5" /> Baixar Resultado TXT
                  </Button>
                  <Button
                    onClick={copyOutput}
                    className="bg-white/20 hover:bg-white/30 text-white font-bold py-2 px-6 rounded-lg transition-colors duration-200 shadow-md flex items-center gap-2"
                  >
                    <Copy className="w-5 h-5" /> Copiar Resultado
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      <footer className="mt-8 text-center text-white/80 text-sm">Desenvolvido por Odair.dev v3</footer>
    </div>
  )
}
