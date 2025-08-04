import type { Recording } from "@/types"

export type ExportFormat = "txt" | "pdf" | "docx" | "mp3"

export interface ExportOptions {
  format: ExportFormat
  includeTimestamps: boolean
  includeMetadata: boolean
}

export async function exportRecording(recording: Recording, options: ExportOptions): Promise<Blob> {
  switch (options.format) {
    case "txt":
      return exportToText(recording, options)
    case "pdf":
      return exportToPDF(recording, options)
    case "docx":
      return exportToDocx(recording, options)
    case "mp3":
      return exportToMp3(recording)
    default:
      throw new Error(`Unsupported export format: ${options.format}`)
  }
}

async function exportToText(recording: Recording, options: ExportOptions): Promise<Blob> {
  let content = ""

  if (options.includeMetadata) {
    content += `Title: ${recording.title}\n`
    content += `Date: ${recording.timestamp.toLocaleString()}\n`
    content += `Duration: ${Math.floor(recording.duration / 60)}:${(recording.duration % 60).toString().padStart(2, "0")}\n`
    content += `\n---\n\n`
  }

  content += recording.transcript || "No transcript available"

  return new Blob([content], { type: "text/plain" })
}

async function exportToPDF(recording: Recording, options: ExportOptions): Promise<Blob> {
  // In a real app, you'd use a PDF library like jsPDF
  // For demo purposes, create a simple text representation
  const content = await exportToText(recording, options)
  const text = await content.text()

  // Simulate PDF generation
  return new Blob([`PDF Content:\n${text}`], { type: "application/pdf" })
}

async function exportToDocx(recording: Recording, options: ExportOptions): Promise<Blob> {
  // In a real app, you'd use a library like docx
  const content = await exportToText(recording, options)
  const text = await content.text()

  // Simulate DOCX generation
  return new Blob([`DOCX Content:\n${text}`], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  })
}

async function exportToMp3(recording: Recording): Promise<Blob> {
  // In a real app, you'd convert the audio to MP3
  // For demo purposes, return a placeholder
  return new Blob(["MP3 audio data"], { type: "audio/mpeg" })
}

export function generateShareableLink(recording: Recording): string {
  // In a real app, this would upload to cloud storage and return a URL
  const encodedData = btoa(
    JSON.stringify({
      id: recording.id,
      title: recording.title,
      transcript: recording.transcript,
    }),
  )

  return `https://ainotetaker.app/shared/${encodedData}`
}

export function generateQRCode(url: string): string {
  // In a real app, you'd use a QR code library
  // For demo purposes, return a placeholder SVG
  return `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="white"/><text x="100" y="100" text-anchor="middle" font-size="12">QR Code for: ${url.slice(0, 20)}...</text></svg>`
}
