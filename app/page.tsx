"use client"
import { DitherStudio } from "@/components/dither-studio"

export default function Home() {
  return (
    <main className="w-screen h-screen bg-background text-foreground overflow-hidden">
      <DitherStudio />
    </main>
  )
}
