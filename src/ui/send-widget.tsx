const OSHI_IDS = ['leila', 'shion', 'luciel', 'myrrha', 'jin'] as const

export type OshiId = (typeof OSHI_IDS)[number]

export function scriptableWidgetUrl(oshiId: string, cityName: string): string {
  return `scriptable:///run/RequiemRose?oshi=${oshiId}&city=${encodeURIComponent(cityName)}`
}

export function isSendableOshi(id: string | null | undefined): id is OshiId {
  return OSHI_IDS.some((oshi) => oshi === id)
}

function isIos(): boolean {
  const ua = navigator.userAgent
  const iPadOs = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1
  return /iPad|iPhone|iPod/.test(ua) || iPadOs
}

export function SendToWidget({ oshiId, cityName }: { oshiId: string | null, cityName: string }) {
  const ios = isIos()
  return (
    <div className="widget-send">
      <button
        type="button"
        className="widget-send-btn"
        data-testid="send-widget"
        onClick={() => {
          if (!isSendableOshi(oshiId) || !cityName) return
          window.location.href = scriptableWidgetUrl(oshiId, cityName)
        }}
      >
        🌹 ウィジェットに送る
      </button>
      <p className="hint">iPhone の Scriptable ウィジェット（RequiemRose）に今の推しと街を送るで</p>
      {ios ? null : <p className="hint widget-send-note">iPhone 以外では Scriptable は開きません。</p>}
    </div>
  )
}
