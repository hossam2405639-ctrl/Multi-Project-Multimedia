import { useEffect, useState } from 'react'
import './App.css'

type Operation = 'grayscale' | 'binary' | 'resize' | 'rotate'

const API_URL = 'http://127.0.0.1:8000/process-image'

function App() {
  const [file, setFile] = useState<File | null>(null)
  const [original, setOriginal] = useState<string | null>(null)
  const [processed, setProcessed] = useState<string | null>(null)
  const [operation, setOperation] = useState<Operation>('grayscale')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    return () => {
      if (original) URL.revokeObjectURL(original)
    }
  }, [original])

  useEffect(() => {
    return () => {
      if (processed) URL.revokeObjectURL(processed)
    }
  }, [processed])

  function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0]
    if (!selected) return

    if (!selected.type.startsWith('image/')) {
      setError('Please select a valid image.')
      return
    }

    setFile(selected)
    setOriginal(URL.createObjectURL(selected))
    setProcessed(null)
    setError('')
  }

  async function processImage() {
    if (!file) return

    setLoading(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(
        `${API_URL}?operation=${operation}`,
        {
          method: 'POST',
          body: formData,
        }
      )

      if (!response.ok) {
        throw new Error(`Processing failed (${response.status})`)
      }

      const blob = await response.blob()

      if (!blob.type.startsWith('image/')) {
        throw new Error('The server did not return an image.')
      }

      setProcessed(URL.createObjectURL(blob))
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="site-header">
        <h1>Multi Project</h1>
        <p>Multimedia Image Processing</p>
      </header>

      <main className="editor">
        <div className="editor-heading">
          <h2>Section 04 — Digital Images</h2>
          <p>Upload an image and apply an OpenCV operation.</p>
        </div>

        <div className="controls">
          <label className="field-label" htmlFor="image-upload">
            Upload Image
          </label>
          <input
            id="image-upload"
            type="file"
            accept="image/*"
            onChange={handleUpload}
          />

          <label className="field-label" htmlFor="operation">
            Image Operation
          </label>
          <select
            id="operation"
            value={operation}
            onChange={(e) => {
              setOperation(e.target.value as Operation)
              setProcessed(null)
            }}
          >
            <option value="grayscale">Grayscale</option>
            <option value="binary">Binary Threshold</option>
            <option value="resize">Resize 300 × 300</option>
            <option value="rotate">Rotate 90° Clockwise</option>
          </select>

          <button
            onClick={processImage}
            disabled={!file || loading}
          >
            {loading ? 'Processing...' : 'Apply Operation'}
          </button>
        </div>

        {error && <p className="error">{error}</p>}

        <div className="comparison">
          <section className="image-panel">
            <h3>Before</h3>
            <div className="image-container">
              {original ? (
                <img src={original} alt="Original" />
              ) : (
                <p>Upload an image to begin.</p>
              )}
            </div>
          </section>

          <section className="image-panel">
            <h3>After</h3>
            <div className="image-container">
              {processed ? (
                <img src={processed} alt="Processed" />
              ) : (
                <p>The processed image will appear here.</p>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

export default App