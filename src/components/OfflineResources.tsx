import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

type WorkerReply = { ok: boolean; message?: string; items?: string[] }

function sendWorkerMessage(data: Record<string, string>): Promise<WorkerReply> {
  return new Promise((resolve, reject) => {
    const worker = navigator.serviceWorker?.controller
    if (!worker) return reject(new Error('Offline support is not ready yet. Refresh the app and try again.'))
    const channel = new MessageChannel()
    channel.port1.onmessage = (event) => resolve(event.data as WorkerReply)
    worker.postMessage(data, [channel.port2])
  })
}

export default function OfflineResources() {
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState('')
  const [items, setItems] = useState<string[]>([])
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const refresh = async () => {
    try {
      const result = await sendWorkerMessage({ action: 'LIST' })
      if (result.ok) setItems(result.items || [])
      else setMessage(result.message || 'Could not load saved resources.')
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Offline list unavailable.') }
  }

  useEffect(() => { if (open) void refresh() }, [open])

  const save = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true); setMessage('')
    try {
      const result = await sendWorkerMessage({ action: 'SAVE', url })
      setMessage(result.message || '')
      if (result.ok) { setUrl(''); await refresh() }
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save resource.') }
    finally { setBusy(false) }
  }

  const remove = async (item: string) => {
    const result = await sendWorkerMessage({ action: 'DELETE', url: item })
    setMessage(result.message || '')
    await refresh()
  }

  return <aside className="offline-manager">
    <button className="offline-toggle" onClick={() => setOpen((value) => !value)} aria-expanded={open}>↓ Offline resources {items.length > 0 && <span>{items.length}</span>}</button>
    {open && <section className="offline-panel" aria-label="Offline resources manager">
      <h3>Save selected resources</h3>
      <p>Paste a resource download link to keep a copy on this device. Only the links you choose are saved.</p>
      <form onSubmit={save}>
        <input type="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="Paste resource link" required />
        <button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save offline'}</button>
      </form>
      {message && <p className="offline-message" role="status">{message}</p>}
      <div className="offline-saved"><strong>Saved on this device ({items.length})</strong>
        {items.map((item) => <div className="offline-saved-item" key={item}><span title={item}>{decodeURIComponent(new URL(item).pathname.split('/').pop() || item)}</span><button onClick={() => void remove(item)}>Remove</button></div>)}
        {items.length === 0 && <small>No resources saved yet.</small>}
      </div>
    </section>}
  </aside>
}
