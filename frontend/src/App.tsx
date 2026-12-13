
import { useEffect, useState } from 'react'
import './App.css'

type Section = '04' | '05' | '06' | '07' | '09'

type Operation =
  | 'bgr'
  | 'grayscale'
  | 'binary'
  | 'resize'
  | 'rotate'
  | 'binary_100'
  | 'resize_150'
  | 'rotate_180'
  | 'matplotlib_histogram'
  | 'manual_histogram'
  | 'grayscale_histogram'
  | 'color_histogram'
  | 'masked_histogram'
  | 'histogram_16_bins'
  | 'verify_total_pixels'
  | 'top_half_histogram'
  | 'cmy'
  | 'cmyk'
  | 'reconstruct_rgb'
  | 'quantization_5bit'
  | 'quantization_4bit'
  | 'quantization_3bit'
  | 'quantization_2bit'
  | 'compare_quantization'
  | 'dwt_single'
  | 'idwt_single'
  | 'dwt_multi'
  | 'idwt_multi'

type CMYKResult = {
  C: number
  M: number
  Y: number
  K: number
}

type VerifiedColor = {
  color: string
  RGB: number[]
  CMYK: number[]
}

type QuantizationResult = {
  original: number[][]
  quantization_2bit: {
    bits: number
    levels: number
    result: number[][]
  }
  quantization_1bit: {
    bits: number
    levels: number
    result: number[][]
  }
}

type WaveletResult = {
  block: number[][]
  cA: number
  cH: number
  cV: number
  cD: number
}

// Backend address: set VITE_API_URL when hosting,
// otherwise the local backend is used

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '')

const sections: {
  id: Section
  title: string
  description: string
  defaultOperation: Operation
}[] = [
  {
    id: '04',
    title: 'Digital Images',
    description:
      'Upload an image and apply an OpenCV operation.',
    defaultOperation: 'grayscale',
  },
  {
    id: '05',
    title: 'Histograms',
    description:
      'Analyze the pixel intensity distribution of an image.',
    defaultOperation: 'matplotlib_histogram',
  },
  {
    id: '06',
    title: 'Color Models',
    description:
      'Convert images from RGB to the CMY and CMYK color models.',
    defaultOperation: 'cmy',
  },
  {
    id: '07',
    title: 'Image Quantization',
    description:
      'Explore intensity levels and reduce image bit depth using NumPy.',
    defaultOperation: 'quantization_5bit',
  },
  {
    id: '09',
    title: 'Wavelet Transform',
    description:
      'Decompose and reconstruct a grayscale image using PyWavelets.',
    defaultOperation: 'dwt_single',
  },
]

const operationGroups: Record<
  Section,
  {
    label: string
    options: {
      value: Operation
      label: string
    }[]
  }[]
> = {
  '04': [
    {
      label: 'Section Operations',
      options: [
        { value: 'bgr', label: 'BGR Image' },
        { value: 'grayscale', label: 'Grayscale' },
        { value: 'binary', label: 'Binary Threshold (127)' },
        { value: 'resize', label: 'Resize 300 × 300' },
        { value: 'rotate', label: 'Rotate 90° Clockwise' },
      ],
    },
    {
      label: 'Student Practice Tasks',
      options: [
        { value: 'binary_100', label: 'Binary Threshold (100)' },
        { value: 'resize_150', label: 'Resize 150 × 150' },
        { value: 'rotate_180', label: 'Rotate 180°' },
      ],
    },
  ],

  '05': [
    {
      label: 'Section Operations',
      options: [
        {
          value: 'matplotlib_histogram',
          label: 'Matplotlib Histogram',
        },
        {
          value: 'manual_histogram',
          label: 'Manual Counting Histogram',
        },
        {
          value: 'grayscale_histogram',
          label: 'Grayscale Histogram',
        },
        {
          value: 'color_histogram',
          label: 'Color Histogram (BGR)',
        },
        {
          value: 'masked_histogram',
          label: 'Masked Histogram',
        },
      ],
    },
    {
      label: 'Student Practice Tasks',
      options: [
        {
          value: 'histogram_16_bins',
          label: '16-Bin Histogram',
        },
        {
          value: 'verify_total_pixels',
          label: 'Verify Total Pixels',
        },
        {
          value: 'top_half_histogram',
          label: 'Top Half Histogram',
        },
      ],
    },
  ],

  '06': [
    {
      label: 'Color Model Operations',
      options: [
        {
          value: 'cmy',
          label: 'CMY Conversion',
        },
        {
          value: 'cmyk',
          label: 'RGB to CMYK Conversion',
        },
        {
          value: 'reconstruct_rgb',
          label: 'Reconstructed RGB from CMYK',
        },
      ],
    },
  ],

  '07': [
    {
      label: 'Image Quantization',
      options: [
        {
          value: 'quantization_5bit',
          label: '5-bit Quantization (32 Levels)',
        },
        {
          value: 'quantization_4bit',
          label: '4-bit Quantization (16 Levels)',
        },
        {
          value: 'quantization_3bit',
          label: '3-bit Quantization (8 Levels)',
        },
        {
          value: 'quantization_2bit',
          label: '2-bit Quantization (4 Levels)',
        },
      ],
    },
    {
      label: 'Comparison',
      options: [
        {
          value: 'compare_quantization',
          label: 'Compare All Quantization Levels',
        },
      ],
    },
  ],

  '09': [
    {
      label: 'Single-Level Transform',
      options: [
        {
          value: 'dwt_single',
          label: 'Level 1 Sub-bands (dwt2)',
        },
        {
          value: 'idwt_single',
          label: 'Reconstructed Image (idwt2)',
        },
      ],
    },
    {
      label: 'Multi-Level Transform (3 Levels)',
      options: [
        {
          value: 'dwt_multi',
          label: 'Level 3 Sub-bands (wavedec2)',
        },
        {
          value: 'idwt_multi',
          label: 'Reconstructed Image (waverec2)',
        },
      ],
    },
  ],
}

const waveletBands = [
  {
    name: 'cA',
    title: 'Approximation',
    text: 'A smaller, smoother version of the image.',
  },
  {
    name: 'cH',
    title: 'Horizontal',
    text: 'Horizontal edges and details.',
  },
  {
    name: 'cV',
    title: 'Vertical',
    text: 'Vertical edges and details.',
  },
  {
    name: 'cD',
    title: 'Diagonal',
    text: 'Diagonal edges and details.',
  },
]

const bitDepths = [
  { bits: 8, levels: 256 },
  { bits: 5, levels: 32 },
  { bits: 4, levels: 16 },
  { bits: 3, levels: 8 },
  { bits: 2, levels: 4 },
  { bits: 1, levels: 2 },
]

const sectionLabels: Record<
  Section,
  {
    operation: string
    button: string
    result: string
  }
> = {
  '04': {
    operation: 'Image Operation',
    button: 'Apply Operation',
    result: 'After',
  },
  '05': {
    operation: 'Histogram Operation',
    button: 'Generate Histogram',
    result: 'Histogram Result',
  },
  '06': {
    operation: 'Color Model Operation',
    button: 'Apply Color Conversion',
    result: 'Color Model Result',
  },
  '07': {
    operation: 'Quantization Operation',
    button: 'Apply Quantization',
    result: 'Quantization Result',
  },
  '09': {
    operation: 'Wavelet Operation',
    button: 'Apply Wavelet Transform',
    result: 'Wavelet Result',
  },
}

function App() {
  const [section, setSection] =
    useState<Section>('04')

  const [file, setFile] =
    useState<File | null>(null)

  const [original, setOriginal] =
    useState<string | null>(null)

  const [processed, setProcessed] =
    useState<string | null>(null)

  const [operation, setOperation] =
    useState<Operation>('grayscale')

  const [loading, setLoading] = useState(false)

  const [error, setError] = useState('')

  // Session 06 - Single Pixel Converter

  const [red, setRed] = useState(255)
  const [green, setGreen] = useState(0)
  const [blue, setBlue] = useState(0)

  const [cmykResult, setCmykResult] =
    useState<CMYKResult | null>(null)

  const [verifiedColors, setVerifiedColors] =
    useState<VerifiedColor[]>([])

  const [pixelLoading, setPixelLoading] =
    useState(false)

  const [verifyLoading, setVerifyLoading] =
    useState(false)

  const [colorError, setColorError] =
    useState('')

  const [verifyError, setVerifyError] =
    useState('')

  // Session 07 - Student Lab Task

  const [quantizationResult, setQuantizationResult] =
    useState<QuantizationResult | null>(null)

  const [taskLoading, setTaskLoading] =
    useState(false)

  const [taskError, setTaskError] =
    useState('')

  // Session 09 - Student Task

  const [waveletResults, setWaveletResults] =
    useState<WaveletResult[]>([])

  const [waveletLoading, setWaveletLoading] =
    useState(false)

  const [waveletError, setWaveletError] =
    useState('')

  const currentSection = sections.find(
    (item) => item.id === section
  )!

  const currentOperation = operationGroups[section]
    .flatMap((group) => group.options)
    .find((item) => item.value === operation)

  const isBusy =
    loading ||
    pixelLoading ||
    verifyLoading ||
    taskLoading ||
    waveletLoading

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

  function changeSection(selected: Section) {
    const nextSection = sections.find(
      (item) => item.id === selected
    )!

    setSection(selected)
    setOperation(nextSection.defaultOperation)
    setProcessed(null)
    setError('')
    setColorError('')
    setVerifyError('')
    setTaskError('')
    setWaveletError('')
  }

  function handleUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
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
    if (!file || loading) return

    setLoading(true)
    setError('')
    setProcessed(null)

    try {
      const formData = new FormData()

      formData.append('file', file)

      const response = await fetch(
        `${API_URL}/process-image?operation=${operation}`,
        {
          method: 'POST',
          body: formData,
        }
      )

      if (!response.ok) {
        throw new Error(
          `Processing failed (${response.status})`
        )
      }

      const blob = await response.blob()

      if (!blob.type.startsWith('image/')) {
        throw new Error(
          'The server did not return an image.'
        )
      }

      setProcessed(URL.createObjectURL(blob))
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong.'
      )
    } finally {
      setLoading(false)
    }
  }

  function updateRGB(
    channel: 'red' | 'green' | 'blue',
    value: number
  ) {
    const validValue = Math.min(
      255,
      Math.max(0, Math.round(value || 0))
    )

    if (channel === 'red') setRed(validValue)
    if (channel === 'green') setGreen(validValue)
    if (channel === 'blue') setBlue(validValue)

    setCmykResult(null)
    setColorError('')
  }

  async function convertPixel() {
    if (pixelLoading) return

    setPixelLoading(true)
    setColorError('')
    setCmykResult(null)

    try {
      const response = await fetch(
        `${API_URL}/rgb-to-cmyk?r=${red}&g=${green}&b=${blue}`
      )

      if (!response.ok) {
        throw new Error(
          'RGB to CMYK conversion failed.'
        )
      }

      const data = await response.json()

      setCmykResult(data.CMYK)
    } catch (err) {
      setColorError(
        err instanceof Error
          ? err.message
          : 'Conversion failed.'
      )
    } finally {
      setPixelLoading(false)
    }
  }

  async function verifyColors() {
    if (verifyLoading) return

    setVerifyLoading(true)
    setVerifyError('')
    setVerifiedColors([])

    try {
      const response = await fetch(
        `${API_URL}/verify-colors`
      )

      if (!response.ok) {
        throw new Error(
          'Color verification failed.'
        )
      }

      const data = await response.json()

      setVerifiedColors(data)
    } catch (err) {
      setVerifyError(
        err instanceof Error
          ? err.message
          : 'Verification failed.'
      )
    } finally {
      setVerifyLoading(false)
    }
  }

  // Session 07 - Execute Python Student Task

  async function runQuantizationTask() {
    if (taskLoading) return

    setTaskLoading(true)
    setTaskError('')
    setQuantizationResult(null)

    try {
      const response = await fetch(
        `${API_URL}/quantization-task`
      )

      if (!response.ok) {
        throw new Error(
          'Quantization task failed.'
        )
      }

      const data: QuantizationResult =
        await response.json()

      setQuantizationResult(data)

    } catch (err) {
      setTaskError(
        err instanceof Error
          ? err.message
          : 'Student task failed.'
      )
    } finally {
      setTaskLoading(false)
    }
  }

  // Session 09 - Execute Python Student Task

  async function runWaveletTask() {
    if (waveletLoading) return

    setWaveletLoading(true)
    setWaveletError('')
    setWaveletResults([])

    try {
      const response = await fetch(
        `${API_URL}/wavelet-task`
      )

      if (!response.ok) {
        throw new Error('Wavelet task failed.')
      }

      const data: WaveletResult[] =
        await response.json()

      setWaveletResults(data)
    } catch (err) {
      setWaveletError(
        err instanceof Error
          ? err.message
          : 'Student task failed.'
      )
    } finally {
      setWaveletLoading(false)
    }
  }

  function renderPixelArray(
    title: string,
    values: number[]
  ) {
    return (
      <div className="pixel-array">

        <div className="pixel-array-heading">
          <h4>{title}</h4>

          <span>
            {new Set(values).size} distinct values
          </span>
        </div>

        <div className="pixel-grid">

          {values.map((value, index) => (
            <div
              key={index}
              className="pixel-cell"
              style={{
                backgroundColor:
                  `rgb(${value}, ${value}, ${value})`,
                color:
                  value > 130 ? '#111827' : '#ffffff',
              }}
            >
              {value}
            </div>
          ))}

        </div>

        <code className="array-code">
          [{values.join(', ')}]
        </code>

      </div>
    )
  }

  return (
    <div className="app">

      <header className="site-header">

        <span className="header-label">
          MULTIMEDIA LAB
        </span>

        <h1>Multi Project</h1>

        <p>Multimedia Systems & Image Processing</p>

        <div className="header-tags">
          <span>Python</span>
          <span>OpenCV</span>
          <span>NumPy</span>
          <span>Matplotlib</span>
          <span>PyWavelets</span>
        </div>

      </header>

      <main className="editor">

        <nav className="section-tabs">

          {sections.map((item) => (
            <button
              key={item.id}
              className={
                section === item.id
                  ? 'section-tab active'
                  : 'section-tab'
              }
              disabled={isBusy}
              aria-pressed={section === item.id}
              onClick={() => changeSection(item.id)}
            >
              <span className="section-number">
                SECTION {item.id}
              </span>

              <span className="section-name">
                {item.title}
              </span>
            </button>
          ))}

        </nav>

        <div className="editor-heading">

          <h2>
            Section {section} — {currentSection.title}
          </h2>

          <p>{currentSection.description}</p>

        </div>

        <div className="controls">

          <label
            className="field-label"
            htmlFor="image-upload"
          >
            Upload Image
          </label>

          <input
            id="image-upload"
            type="file"
            accept="image/*"
            disabled={loading}
            onChange={handleUpload}
          />

          {file && (
            <p className="file-info">
              {file.name} — {(file.size / 1024).toFixed(1)} KB
            </p>
          )}

          <label
            className="field-label"
            htmlFor="operation"
          >
            {sectionLabels[section].operation}
          </label>

          <select
            id="operation"
            value={operation}
            disabled={loading}
            onChange={(e) => {
              setOperation(e.target.value as Operation)
              setProcessed(null)
              setError('')
            }}
          >

            {operationGroups[section].map((group) => (
              <optgroup
                key={group.label}
                label={group.label}
              >
                {group.options.map((item) => (
                  <option
                    key={item.value}
                    value={item.value}
                  >
                    {item.label}
                  </option>
                ))}
              </optgroup>
            ))}

          </select>

          <button
            onClick={processImage}
            disabled={!file || loading}
          >
            {loading
              ? 'Processing...'
              : sectionLabels[section].button}
          </button>

        </div>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <div
          className={
            section === '07' &&
            operation === 'compare_quantization'
              ? 'comparison full-comparison'
              : 'comparison'
          }
        >

          <section className="image-panel">

            <h3>
              {section === '04'
                ? 'Before'
                : 'Original Image'}
            </h3>

            <div className="image-container">

              {original ? (
                <img
                  src={original}
                  alt="Original Image"
                />
              ) : (
                <p>Upload an image to begin.</p>
              )}

            </div>

          </section>

          <section className="image-panel">

            <h3>
              {sectionLabels[section].result}
            </h3>

            <div className="image-container">

              {processed ? (
                <img
                  src={processed}
                  alt={
                    currentOperation?.label ||
                    'Processed Image'
                  }
                />
              ) : (
                <p>
                  {loading
                    ? 'Processing image...'
                    : 'The result will appear here.'}
                </p>
              )}

            </div>

            {processed && (
              <p className="result-caption">
                {currentOperation?.label}
              </p>
            )}

          </section>

        </div>

        {/* SESSION 06 - COLOR MODELS */}

        {section === '06' && (
          <>

            <section className="color-information">

              <h3>Understanding Color Models</h3>

              <div className="ink-grid">

                <div className="ink-card">
                  <div className="ink-swatch cyan" />
                  <strong>Cyan</strong>
                  <span>C = 1 − R</span>
                </div>

                <div className="ink-card">
                  <div className="ink-swatch magenta" />
                  <strong>Magenta</strong>
                  <span>M = 1 − G</span>
                </div>

                <div className="ink-card">
                  <div className="ink-swatch yellow" />
                  <strong>Yellow</strong>
                  <span>Y = 1 − B</span>
                </div>

                <div className="ink-card">
                  <div className="ink-swatch black" />
                  <strong>Black</strong>
                  <span>K = 1 − max(R,G,B)</span>
                </div>

              </div>

              <p className="information-note">
                CMY uses normalized RGB complements.
                CMYK introduces a black ink channel.
                The CMYK preview shows the four channels
                as RGBA, so K acts as transparency and
                the colors differ from a printed image.
              </p>

            </section>

            <section className="calculator">

              <div className="subsection-heading">
                <span>STUDENT PRACTICE TASK</span>

                <h3>
                  Single-Pixel RGB to CMYK Converter
                </h3>

                <p>
                  Enter RGB values between 0 and 255.
                </p>
              </div>

              <div className="calculator-grid">

                <div className="rgb-controls">

                  {([
                    {
                      key: 'red',
                      label: 'Red (R)',
                      value: red,
                    },
                    {
                      key: 'green',
                      label: 'Green (G)',
                      value: green,
                    },
                    {
                      key: 'blue',
                      label: 'Blue (B)',
                      value: blue,
                    },
                  ] as const).map((channel) => (
                    <div
                      className="rgb-field"
                      key={channel.key}
                    >

                      <label htmlFor={`${channel.key}-value`}>
                        {channel.label}
                      </label>

                      <div className="rgb-input-row">

                        <input
                          className={`rgb-slider ${channel.key}`}
                          type="range"
                          min="0"
                          max="255"
                          value={channel.value}
                          disabled={pixelLoading}
                          aria-label={channel.label}
                          onChange={(e) =>
                            updateRGB(
                              channel.key,
                              Number(e.target.value)
                            )
                          }
                        />

                        <input
                          id={`${channel.key}-value`}
                          type="number"
                          min="0"
                          max="255"
                          value={channel.value}
                          disabled={pixelLoading}
                          onChange={(e) =>
                            updateRGB(
                              channel.key,
                              Number(e.target.value)
                            )
                          }
                        />

                      </div>

                    </div>
                  ))}

                  <div
                    className="color-preview"
                    style={{
                      backgroundColor:
                        `rgb(${red}, ${green}, ${blue})`,
                    }}
                  />

                  <p className="rgb-value">
                    RGB ({red}, {green}, {blue})
                  </p>

                  <button
                    className="primary-button"
                    onClick={convertPixel}
                    disabled={pixelLoading}
                  >
                    {pixelLoading
                      ? 'Converting...'
                      : 'Convert RGB to CMYK'}
                  </button>

                </div>

                <div className="cmyk-results">

                  <h4>CMYK Output</h4>

                  {cmykResult ? (
                    <>
                      {([
                        {
                          key: 'C',
                          label: 'Cyan',
                          color: 'cyan',
                        },
                        {
                          key: 'M',
                          label: 'Magenta',
                          color: 'magenta',
                        },
                        {
                          key: 'Y',
                          label: 'Yellow',
                          color: 'yellow',
                        },
                        {
                          key: 'K',
                          label: 'Black',
                          color: 'black',
                        },
                      ] as const).map((channel) => (
                        <div
                          className="result-channel"
                          key={channel.key}
                        >

                          <div className="channel-label">

                            <span>
                              {channel.label} ({channel.key})
                            </span>

                            <strong>
                              {(cmykResult[channel.key] * 100)
                                .toFixed(2)}%
                            </strong>

                          </div>

                          <div className="channel-track">

                            <div
                              className={`channel-fill ${channel.color}`}
                              style={{
                                width:
                                  `${cmykResult[channel.key] * 100}%`,
                              }}
                            />

                          </div>

                          <small>
                            Normalized value:
                            {' '}
                            {cmykResult[channel.key].toFixed(4)}
                          </small>

                        </div>
                      ))}
                    </>
                  ) : (
                    <p className="empty-result">
                      Convert an RGB color to display
                      its CMYK values.
                    </p>
                  )}

                </div>

              </div>

              {colorError && (
                <p className="error" role="alert">
                  {colorError}
                </p>
              )}

            </section>

            <section className="verification">

              <div className="subsection-heading">

                <h3>Standard Color Verification</h3>

                <p>
                  Test the conversion using six
                  benchmark colors.
                </p>

              </div>

              <button
                className="primary-button verify-button"
                onClick={verifyColors}
                disabled={verifyLoading}
              >
                {verifyLoading
                  ? 'Verifying...'
                  : 'Verify Standard Colors'}
              </button>

              {verifyError && (
                <p className="error" role="alert">
                  {verifyError}
                </p>
              )}

              {verifiedColors.length > 0 && (
                <div className="table-wrapper">

                  <table className="verification-table">

                    <thead>
                      <tr>
                        <th>Color</th>
                        <th>RGB</th>
                        <th>C</th>
                        <th>M</th>
                        <th>Y</th>
                        <th>K</th>
                      </tr>
                    </thead>

                    <tbody>

                      {verifiedColors.map((item) => (
                        <tr key={item.color}>

                          <td>
                            <div className="table-color">

                              <span
                                className="small-swatch"
                                style={{
                                  backgroundColor:
                                    `rgb(${item.RGB.join(',')})`,
                                }}
                              />

                              {item.color}

                            </div>
                          </td>

                          <td>
                            ({item.RGB.join(', ')})
                          </td>

                          {item.CMYK.map((value, index) => (
                            <td key={index}>
                              {value.toFixed(2)}
                            </td>
                          ))}

                        </tr>
                      ))}

                    </tbody>

                  </table>

                </div>
              )}

            </section>

          </>
        )}

        {/* SESSION 07 - IMAGE QUANTIZATION */}

        {section === '07' && (
          <>

            <section className="quantization-information">

              <div className="subsection-heading">

                <span>QUANTIZATION FUNDAMENTALS</span>

                <h3>Understanding Bit Depth</h3>

                <p>
                  Quantization reduces the number of
                  distinct intensity levels in an image.
                </p>

              </div>

              <div className="quantization-formula">

                <div>
                  <span>Intensity Levels</span>
                  <strong>L = 2<sup>b</sup></strong>
                </div>

                <div>
                  <span>Original Bit Depth</span>
                  <strong>8 bits</strong>
                </div>

                <div>
                  <span>Original Intensity Levels</span>
                  <strong>256</strong>
                </div>

              </div>

              <div className="bit-depth-list">

                {bitDepths.map((item) => (
                  <div
                    className="bit-depth-row"
                    key={item.bits}
                  >

                    <div className="bit-depth-heading">

                      <strong>
                        {item.bits}-bit
                      </strong>

                      <span>
                        {item.levels} levels
                        {item.bits === 8
                          ? ' — Original'
                          : item.bits === 1
                            ? ' — Lab Task'
                            : ''}
                      </span>

                    </div>

                    <div
                      className="intensity-strip"
                      role="img"
                      aria-label={
                        `${item.bits}-bit grayscale intensity illustration`
                      }
                    >

                      {Array.from(
                        { length: item.levels },
                        (_, index) => {
                          const intensity = Math.floor(
                            index * 255 /
                            (item.levels - 1)
                          )

                          return (
                            <div
                              key={index}
                              style={{
                                backgroundColor:
                                  `rgb(${intensity}, ${intensity}, ${intensity})`,
                              }}
                            />
                          )
                        }
                      )}

                    </div>

                    <div className="intensity-labels">
                      <span>0</span>
                      <span>255</span>
                    </div>

                  </div>
                ))}

              </div>

              <p className="information-note">
                These strips illustrate theoretical
                grayscale intensity levels from 0 to 255.
                The actual image quantization uses
                the maximum pixel value of the input image.
              </p>

            </section>

            <section className="quantization-pipeline">

              <div className="subsection-heading">

                <span>NUMPY ALGORITHM</span>

                <h3>Quantization Pipeline</h3>

                <p>
                  The three main steps used in Session 07.
                </p>

              </div>

              <div className="pipeline-grid">

                <div className="pipeline-card">
                  <span className="step-number">01</span>

                  <h4>Create Bins</h4>

                  <code>np.linspace()</code>

                  <p>
                    Generate evenly spaced intensity
                    levels using the image maximum
                    and the selected bit depth.
                  </p>
                </div>

                <div className="pipeline-card">
                  <span className="step-number">02</span>

                  <h4>Digitize Pixels</h4>

                  <code>np.digitize()</code>

                  <p>
                    Assign each pixel intensity
                    to its corresponding bin index.
                  </p>
                </div>

                <div className="pipeline-card">
                  <span className="step-number">03</span>

                  <h4>Map Values</h4>

                  <code>np.vectorize()</code>

                  <p>
                    Map the adjusted bin indices
                    back to intensity values.
                  </p>
                </div>

              </div>

            </section>

            <section className="quantization-task">

              <div className="subsection-heading">

                <span>STUDENT LAB TASK</span>

                <h3>
                  2-bit & 1-bit Quantization
                </h3>

                <p>
                  Execute the original NumPy array
                  exercise from Session 07.
                  No image upload is required.
                </p>

              </div>

              <div className="task-input">

                {renderPixelArray(
                  'Input Array',
                  [0, 50, 100, 150, 200, 255]
                )}

              </div>

              <button
                className="primary-button task-button"
                onClick={runQuantizationTask}
                disabled={taskLoading}
              >
                {taskLoading
                  ? 'Running Student Task...'
                  : 'Run Quantization Task'}
              </button>

              {taskError && (
                <p className="error" role="alert">
                  {taskError}
                </p>
              )}

              {quantizationResult && (
                <div className="task-results">

                  {renderPixelArray(
                    'Original Array',
                    quantizationResult.original.flat()
                  )}

                  {renderPixelArray(
                    '2-bit Result — 4 Levels',
                    quantizationResult
                      .quantization_2bit.result.flat()
                  )}

                  {renderPixelArray(
                    '1-bit Result — 2 Levels',
                    quantizationResult
                      .quantization_1bit.result.flat()
                  )}

                  <p className="information-note">
                    Results generated by the Python
                    quantization algorithm.
                  </p>

                </div>
              )}

            </section>

          </>
        )}

        {/* SESSION 09 - WAVELET TRANSFORM */}

        {section === '09' && (
          <>

            <section className="wavelet-information">

              <div className="subsection-heading">

                <span>WAVELET FUNDAMENTALS</span>

                <h3>Understanding the Sub-bands</h3>

                <p>
                  Each 2D DWT level splits the image into
                  four sub-bands. The image operations use
                  the db5 wavelet.
                </p>

              </div>

              <div className="pipeline-grid wavelet-grid">

                {waveletBands.map((band) => (
                  <div
                    className="pipeline-card"
                    key={band.name}
                  >
                    <span className="step-number">
                      {band.name}
                    </span>

                    <h4>{band.title}</h4>

                    <p>{band.text}</p>
                  </div>
                ))}

              </div>

            </section>

            <section className="wavelet-task">

              <div className="subsection-heading">

                <span>STUDENT TASK</span>

                <h3>2 × 2 Blocks with Haar Wavelet</h3>

                <p>
                  Apply pywt.dwt2 to the blocks
                  [[1, 2], [3, 4]] and [[9, 9], [0, 0]].
                  No image upload is required.
                </p>

              </div>

              <button
                className="primary-button task-button"
                onClick={runWaveletTask}
                disabled={waveletLoading}
              >
                {waveletLoading
                  ? 'Running Student Task...'
                  : 'Run Wavelet Task'}
              </button>

              {waveletError && (
                <p className="error" role="alert">
                  {waveletError}
                </p>
              )}

              {waveletResults.length > 0 && (
                <div className="table-wrapper">

                  <table className="verification-table">

                    <thead>
                      <tr>
                        <th>Block</th>
                        <th>cA</th>
                        <th>cH</th>
                        <th>cV</th>
                        <th>cD</th>
                      </tr>
                    </thead>

                    <tbody>

                      {waveletResults.map((item) => {
                        const block =
                          JSON.stringify(item.block)

                        return (
                          <tr key={block}>
                            <td>{block}</td>
                            <td>{item.cA.toFixed(2)}</td>
                            <td>{item.cH.toFixed(2)}</td>
                            <td>{item.cV.toFixed(2)}</td>
                            <td>{item.cD.toFixed(2)}</td>
                          </tr>
                        )
                      })}

                    </tbody>

                  </table>

                </div>
              )}

            </section>

          </>
        )}

      </main>

      <footer className="site-footer">
        Multi Project — Multimedia Systems & Programming
      </footer>

    </div>
  )
}

export default App
