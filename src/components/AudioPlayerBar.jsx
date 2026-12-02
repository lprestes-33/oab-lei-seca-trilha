import { Pause, Play, Square, Volume2, SkipForward } from 'lucide-react'

const RATES = [1.0, 1.25, 1.5, 1.75, 2.0]

export function AudioPlayerBar({ speech, autoAdvance, setAutoAdvance }) {
  if (!speech.supported || (!speech.isPlaying && !speech.currentLabel)) return null

  return (
    <div className="audio-bar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 180, flex: 1 }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            background: 'var(--primary-soft)',
            display: 'grid',
            placeItems: 'center',
            color: '#a5b4fc',
            flexShrink: 0,
          }}
        >
          <Volume2 size={18} />
        </div>
        <div style={{ overflow: 'hidden' }}>
          <div style={{ fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {speech.currentLabel}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            {speech.isPaused ? 'Pausado' : 'Reproduzindo áudio (pt-BR)'}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <button className="btn btn-primary" onClick={speech.togglePause} style={{ padding: '7px 12px' }}>
          {speech.isPaused ? <Play size={15} /> : <Pause size={15} />}
          {speech.isPaused ? 'Continuar' : 'Pausar'}
        </button>

        <button className="btn" onClick={speech.stop} style={{ padding: '7px 10px' }} title="Parar áudio">
          <Square size={14} />
        </button>

        <select
          value={speech.rate}
          onChange={(e) => speech.setRate(Number(e.target.value))}
          style={{
            background: 'var(--bg-card)',
            color: 'var(--text)',
            border: '1px solid var(--border)',
            borderRadius: 8,
            padding: '6px 8px',
            fontSize: 12,
            fontWeight: 600,
          }}
          title="Velocidade da fala"
        >
          {RATES.map((r) => (
            <option key={r} value={r}>
              {r}x
            </option>
          ))}
        </select>

        {speech.voices.length > 1 && (
          <select
            value={speech.selectedVoiceURI}
            onChange={(e) => speech.setSelectedVoiceURI(e.target.value)}
            style={{
              background: 'var(--bg-card)',
              color: 'var(--text)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              padding: '6px 8px',
              fontSize: 12,
              maxWidth: 145,
            }}
            title="Voz pt-BR"
          >
            {speech.voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name.replace(/Microsoft |Google /g, '')}
              </option>
            ))}
          </select>
        )}

        <button
          className={`pill ${autoAdvance ? 'active' : ''}`}
          onClick={() => setAutoAdvance((v) => !v)}
          title="Reproduzir próximo artigo da trilha automaticamente"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
        >
          <SkipForward size={13} /> Auto
        </button>
      </div>
    </div>
  )
}
