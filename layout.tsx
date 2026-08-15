import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RT Lean Activities Pro | Inteligência Artificial para Negócios",
  description: "Automação, agentes de IA, sites e soluções inteligentes para profissionais e empresas.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
