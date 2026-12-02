import { useState } from 'react'
import { Cloud, CloudOff, Download, RefreshCw, Upload, X, ExternalLink, CheckCircle2 } from 'lucide-react'

export function SyncModal({
  open,
  onClose,
  syncConfig,
  syncStatus,
  syncError,
  lastSyncedAt,
  onConnect,
  onDisconnect,
  onSyncNow,
  onExportJson,
  onImportJson,
}) {
  const [tokenInput, setTokenInput] = useState(syncConfig.token || '')
  const [gistIdInput, setGistIdInput] = useState(syncConfig.gistId || '')

  if (!open) return null

  const isConnected = !!syncConfig.token

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!tokenInput.trim()) return
    onConnect({ token: tokenInput.trim(), gistId: gistIdInput.trim() })
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result)
        onImportJson(parsed)
      } catch {
        alert('Arquivo JSON inválido.')
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 560 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Cloud size={22} color="#6366f1" />
            <h2 style={{ margin: 0, fontSize: 18 }}>Sincronizar entre Dispositivos</h2>
          </div>
          <button className="btn" onClick={onClose}>
            <X size={16} /> Fechar
          </button>
        </div>

        <p style={{ fontSize: 13.5, color: 'var(--text-muted)', marginTop: 0 }}>
          Sincronize seu progresso (artigos concluídos e favoritos) automaticamente entre celular, tablet e computador usando um <strong>Gist privado</strong> na sua conta GitHub.
        </p>

        {isConnected ? (
          <div className="insight-box insight-comment" style={{ marginBottom: 16 }}>
            <div className="insight-label" style={{ color: '#34d399' }}>
              <CheckCircle2 size={14} /> Sincronização em Nuvem Ativa
            </div>
            <div style={{ fontSize: 13, marginBottom: 10 }}>
              <div>Status: <strong>{syncStatus === 'syncing' ? 'Sincronizando...' : 'Conectado'}</strong></div>
              {syncConfig.gistId && (
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Gist ID: <code>{syncConfig.gistId}</code>
                </div>
              )}
              {lastSyncedAt && (
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Última sincronização: {new Date(lastSyncedAt).toLocaleString('pt-BR')}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={onSyncNow} disabled={syncStatus === 'syncing'}>
                <RefreshCw size={14} /> Sincronizar Agora
              </button>
              <button className="btn" onClick={onDisconnect}>
                <CloudOff size={14} /> Desconectar
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="progress-card" style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 13, marginBottom: 10 }}>
              <strong>Como configurar (1 minuto):</strong>
              <ol style={{ margin: '6px 0 10px', paddingLeft: 18, color: 'var(--text-muted)', fontSize: 12.5 }}>
                <li>
                  Gere um token com permissão apenas de <code>gist</code>:{' '}
                  <a
                    href="https://github.com/settings/tokens/new?scopes=gist&description=OAB-Lei-Seca-Sync"
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: '#a5b4fc', textDecoration: 'underline' }}
                  >
                    Criar Token no GitHub <ExternalLink size={11} style={{ verticalAlign: -1 }} />
                  </a>
                </li>
                <li>Cole o mesmo token no computador e no celular — o app encontra seu progresso automaticamente.</li>
              </ol>
            </div>

            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              GitHub Personal Access Token (escopo gist)
            </label>
            <input
              type="password"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="ghp_..."
              required
              style={{
                width: '100%',
                padding: '9px 11px',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--bg)',
                color: 'var(--text)',
                marginBottom: 10,
                fontSize: 13,
              }}
            />

            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              Gist ID (opcional — deixe em branco para detectar automaticamente)
            </label>
            <input
              type="text"
              value={gistIdInput}
              onChange={(e) => setGistIdInput(e.target.value)}
              placeholder="Opcional"
              style={{
                width: '100%',
                padding: '9px 11px',
                borderRadius: 8,
                border: '1px solid var(--border)',
                background: 'var(--bg)',
                color: 'var(--text)',
                marginBottom: 12,
                fontSize: 13,
              }}
            />

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              <Cloud size={15} /> Conectar e Sincronizar
            </button>
          </form>
        )}

        {syncError && (
          <div style={{ background: 'var(--danger-soft)', color: '#fca5a5', padding: '10px 12px', borderRadius: 10, fontSize: 12.5, marginBottom: 14 }}>
            {syncError}
          </div>
        )}

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
          <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 8, color: 'var(--text-muted)' }}>
            Backup Manual (Exportar / Importar JSON)
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn" onClick={onExportJson}>
              <Download size={14} /> Exportar Progresso
            </button>
            <label className="btn" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> Importar Progresso
              <input type="file" accept="application/json" onChange={handleFileChange} style={{ display: 'none' }} />
            </label>
          </div>
        </div>
      </div>
    </div>
  )
}
