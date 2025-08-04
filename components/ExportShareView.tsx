"use client"

import { useState } from "react"
import type { Recording } from "@/types"
import type { ExportFormat, ExportOptions } from "@/lib/exportService"
import { exportRecording, generateShareableLink, generateQRCode } from "@/lib/exportService"

interface ExportShareViewProps {
  recording: Recording | null
  onBack: () => void
}

export function ExportShareView({ recording, onBack }: ExportShareViewProps) {
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>("txt")
  const [includeTimestamps, setIncludeTimestamps] = useState(true)
  const [includeMetadata, setIncludeMetadata] = useState(true)
  const [isExporting, setIsExporting] = useState(false)
  const [shareableLink, setShareableLink] = useState<string>("")
  const [qrCode, setQRCode] = useState<string>("")

  if (!recording) return null

  const formatOptions: { value: ExportFormat; label: string; icon: string }[] = [
    { value: "txt", label: "Text File (.txt)", icon: "📄" },
    { value: "pdf", label: "PDF Document (.pdf)", icon: "📋" },
    { value: "docx", label: "Word Document (.docx)", icon: "📝" },
    { value: "mp3", label: "Audio File (.mp3)", icon: "🎵" },
  ]

  const handleExport = async () => {
    setIsExporting(true)
    try {
      const options: ExportOptions = {
        format: selectedFormat,
        includeTimestamps,
        includeMetadata,
      }

      const blob = await exportRecording(recording, options)

      // Create download link
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${recording.title}.${selectedFormat}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Export failed:", error)
      alert("Export failed. Please try again.")
    } finally {
      setIsExporting(false)
    }
  }

  const handleGenerateLink = () => {
    const link = generateShareableLink(recording)
    setShareableLink(link)
    setQRCode(generateQRCode(link))
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareableLink)
      alert("Link copied to clipboard!")
    } catch (error) {
      console.error("Failed to copy link:", error)
    }
  }

  const handleEmailShare = () => {
    const subject = encodeURIComponent(`Recording: ${recording.title}`)
    const body = encodeURIComponent(`Check out this recording: ${shareableLink}`)
    window.open(`mailto:?subject=${subject}&body=${body}`)
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Navigation Bar */}
      <div className="flex items-center justify-between p-4 bg-white shadow-sm">
        <button onClick={onBack} className="text-[#007AFF] font-medium">
          Cancel
        </button>
        <h1 className="text-lg font-semibold text-black">Export & Share</h1>
        <button
          onClick={handleExport}
          disabled={isExporting}
          className="text-[#007AFF] font-medium disabled:opacity-50"
        >
          {isExporting ? "Exporting..." : "Done"}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Recording Info */}
        <div className="p-4 bg-white border-b border-gray-100">
          <h2 className="text-xl font-semibold text-black mb-2">{recording.title}</h2>
          <div className="flex items-center space-x-4 text-sm text-[#8E8E93]">
            <span>
              {Math.floor(recording.duration / 60)}:{(recording.duration % 60).toString().padStart(2, "0")}
            </span>
            <span>•</span>
            <span>{recording.timestamp.toLocaleDateString()}</span>
          </div>
        </div>

        {/* Export Format Selection */}
        <div className="p-4">
          <h3 className="text-lg font-semibold text-black mb-4">Export Format</h3>
          <div className="space-y-3">
            {formatOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setSelectedFormat(option.value)}
                className={`w-full p-4 rounded-xl border-2 transition-colors ${
                  selectedFormat === option.value ? "border-[#007AFF] bg-blue-50" : "border-gray-200 bg-white"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{option.icon}</span>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-black">{option.label}</p>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      selectedFormat === option.value ? "border-[#007AFF] bg-[#007AFF]" : "border-gray-300"
                    }`}
                  >
                    {selectedFormat === option.value && <div className="w-3 h-3 bg-white rounded-full"></div>}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Export Options */}
        {selectedFormat !== "mp3" && (
          <div className="p-4 border-t border-gray-100">
            <h3 className="text-lg font-semibold text-black mb-4">Options</h3>
            <div className="space-y-4">
              <label className="flex items-center justify-between">
                <span className="text-base text-black">Include timestamps</span>
                <input
                  type="checkbox"
                  checked={includeTimestamps}
                  onChange={(e) => setIncludeTimestamps(e.target.checked)}
                  className="w-5 h-5 text-[#007AFF] rounded focus:ring-[#007AFF]"
                />
              </label>
              <label className="flex items-center justify-between">
                <span className="text-base text-black">Include metadata</span>
                <input
                  type="checkbox"
                  checked={includeMetadata}
                  onChange={(e) => setIncludeMetadata(e.target.checked)}
                  className="w-5 h-5 text-[#007AFF] rounded focus:ring-[#007AFF]"
                />
              </label>
            </div>
          </div>
        )}

        {/* Preview */}
        <div className="p-4 border-t border-gray-100">
          <h3 className="text-lg font-semibold text-black mb-4">Preview</h3>
          <div className="bg-[#F2F2F7] rounded-xl p-4 max-h-40 overflow-y-auto">
            {selectedFormat === "mp3" ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-[#007AFF] rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
                  </svg>
                </div>
                <p className="text-[#8E8E93]">Audio file will be exported</p>
              </div>
            ) : (
              <div className="text-sm text-black">
                {includeMetadata && (
                  <>
                    <p>
                      <strong>Title:</strong> {recording.title}
                    </p>
                    <p>
                      <strong>Date:</strong> {recording.timestamp.toLocaleString()}
                    </p>
                    <p>
                      <strong>Duration:</strong> {Math.floor(recording.duration / 60)}:
                      {(recording.duration % 60).toString().padStart(2, "0")}
                    </p>
                    <hr className="my-3" />
                  </>
                )}
                <p className="whitespace-pre-wrap">{recording.transcript?.slice(0, 200)}...</p>
              </div>
            )}
          </div>
        </div>

        {/* Sharing Options */}
        <div className="p-4 border-t border-gray-100">
          <h3 className="text-lg font-semibold text-black mb-4">Share</h3>

          {!shareableLink ? (
            <button
              onClick={handleGenerateLink}
              className="w-full bg-[#007AFF] text-white rounded-xl p-4 font-medium active:scale-98 transition-transform"
            >
              Generate Shareable Link
            </button>
          ) : (
            <div className="space-y-4">
              {/* Link Display */}
              <div className="bg-[#F2F2F7] rounded-xl p-4">
                <p className="text-sm text-[#8E8E93] mb-2">Shareable Link</p>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={shareableLink}
                    readOnly
                    className="flex-1 bg-white rounded-lg px-3 py-2 text-sm border border-gray-200"
                  />
                  <button
                    onClick={handleCopyLink}
                    className="px-4 py-2 bg-[#007AFF] text-white rounded-lg text-sm font-medium"
                  >
                    Copy
                  </button>
                </div>
              </div>

              {/* QR Code */}
              {qrCode && (
                <div className="bg-white rounded-xl p-4 text-center">
                  <p className="text-sm text-[#8E8E93] mb-3">QR Code</p>
                  <img
                    src={qrCode || "/placeholder.svg"}
                    alt="QR Code"
                    className="w-32 h-32 mx-auto border border-gray-200 rounded-lg"
                  />
                </div>
              )}

              {/* Share Actions */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleEmailShare}
                  className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-center space-x-2 active:scale-98 transition-transform"
                >
                  <svg className="w-5 h-5 text-[#007AFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  <span className="font-medium text-black">Email</span>
                </button>
                <button
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: recording.title,
                        url: shareableLink,
                      })
                    }
                  }}
                  className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-center space-x-2 active:scale-98 transition-transform"
                >
                  <svg className="w-5 h-5 text-[#007AFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z"
                    />
                  </svg>
                  <span className="font-medium text-black">More</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
