const GIST_FILENAME = 'oab-lei-seca-progress.json'
const GIST_DESC = 'OAB 1a Fase Lei Seca - Progresso Sincronizado'

function headers(token) {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token.trim()}`,
    'Content-Type': 'application/json',
  }
}

export async function findOrFetchGist(token, knownGistId = '') {
  if (knownGistId) {
    const res = await fetch(`https://api.github.com/gists/${knownGistId.trim()}`, {
      headers: headers(token),
    })
    if (res.ok) {
      const gist = await res.json()
      const file = gist.files?.[GIST_FILENAME]
      if (file?.content) {
        return { gistId: gist.id, data: JSON.parse(file.content) }
      }
      return { gistId: gist.id, data: null }
    }
  }

  // Auto-discover existing sync gist in user's account
  const listRes = await fetch('https://api.github.com/gists?per_page=50', {
    headers: headers(token),
  })
  if (!listRes.ok) {
    const errText = await listRes.text()
    throw new Error(`Erro GitHub (${listRes.status}): ${errText.slice(0, 120)}`)
  }
  const gists = await listRes.json()
  const match = gists.find((g) => g.files && g.files[GIST_FILENAME])
  if (!match) return { gistId: '', data: null }

  const fullRes = await fetch(`https://api.github.com/gists/${match.id}`, {
    headers: headers(token),
  })
  if (!fullRes.ok) throw new Error(`Erro ao ler Gist (${fullRes.status})`)
  const fullGist = await fullRes.json()
  const content = fullGist.files?.[GIST_FILENAME]?.content
  return {
    gistId: fullGist.id,
    data: content ? JSON.parse(content) : null,
  }
}

export async function saveGistState(token, gistId, payload) {
  const body = JSON.stringify({
    description: GIST_DESC,
    public: false,
    files: {
      [GIST_FILENAME]: {
        content: JSON.stringify(payload, null, 2),
      },
    },
  })

  if (gistId) {
    const res = await fetch(`https://api.github.com/gists/${gistId}`, {
      method: 'PATCH',
      headers: headers(token),
      body,
    })
    if (!res.ok) throw new Error(`Erro ao salvar no Gist (${res.status})`)
    const updated = await res.json()
    return updated.id
  }

  const res = await fetch('https://api.github.com/gists', {
    method: 'POST',
    headers: headers(token),
    body,
  })
  if (!res.ok) throw new Error(`Erro ao criar Gist (${res.status})`)
  const created = await res.json()
  return created.id
}
