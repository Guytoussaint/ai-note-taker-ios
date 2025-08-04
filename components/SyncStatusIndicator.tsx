"use client"

interface SyncStatusIndicatorProps {
  isOnline: boolean
  pendingSyncs: number
  syncInProgress: boolean
}

export function SyncStatusIndicator({ isOnline, pendingSyncs, syncInProgress }: SyncStatusIndicatorProps) {
  if (isOnline && pendingSyncs === 0 && !syncInProgress) {
    return null // Don't show anything when everything is synced
  }

  const getStatusInfo = () => {
    if (!isOnline) {
      return {
        color: "bg-orange-500",
        text: "Offline",
        icon: "📱",
      }
    }

    if (syncInProgress) {
      return {
        color: "bg-blue-500",
        text: "Syncing...",
        icon: "🔄",
      }
    }

    if (pendingSyncs > 0) {
      return {
        color: "bg-yellow-500",
        text: `${pendingSyncs} pending`,
        icon: "⏳",
      }
    }

    return {
      color: "bg-green-500",
      text: "Synced",
      icon: "✅",
    }
  }

  const status = getStatusInfo()

  return (
    <div className="fixed top-16 right-4 z-50">
      <div
        className={`${status.color} text-white px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1 shadow-lg`}
      >
        <span>{status.icon}</span>
        <span>{status.text}</span>
      </div>
    </div>
  )
}
