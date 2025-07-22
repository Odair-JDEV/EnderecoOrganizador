import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Toaster } from "@/components/ui/toaster" // Certifique-se de que este import está correto

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Organizador Endereço",
  description: "Organize seus dados de endereço de arquivos TXT.",
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>
        {children}
        <Toaster />
      </body>
    </html>
  )
}
