import type { AppProps } from "next/app"
import { IBM_Plex_Mono } from "next/font/google"
import { cn } from "@/lib/utils"

export const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-ibm-plex-mono",
})

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <main className={cn("min-h-screen bg-[#fffcf5]", ibmPlexMono.className)}>
      <Component {...pageProps} />
    </main>
  )
}

export default MyApp

