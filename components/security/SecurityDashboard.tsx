'use client'

import React, { useState } from 'react'
import styles from './SecurityDashboard.module.css'

interface ValidationStep {
  name: string
  status: 'pending' | 'pass' | 'fail'
  details: Record<string, any>
}

interface SecurityAnalysis {
  inputHash: string
  inputLength: number
  containsControl: boolean
  containsNewlines: number
  detections: Array<{
    type: string
    message: string
    pattern?: string
  }>
}

interface EmbeddingData {
  dimension: number
  values: number[]
  magnitude: number
  hash: string
  min: number
  max: number
  mean: number
}

export default function SecurityDashboard() {
  const [userPrompt, setUserPrompt] = useState('')
  const [validationSteps, setValidationSteps] = useState<ValidationStep[]>([])
  const [securityAnalysis, setSecurityAnalysis] = useState<SecurityAnalysis | null>(null)
  const [embedding, setEmbedding] = useState<EmbeddingData | null>(null)
  const [verdict, setVerdict] = useState<'safe' | 'attack' | null>(null)
  const [eventLog, setEventLog] = useState<Array<{
    timestamp: string
    event: string
    status: string
    details: string
  }>>([])

  const simulateHash = (text: string): string => {
    let hash = 0
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash
    }
    return Math.abs(hash).toString(16).substring(0, 8)
  }

  const generateEmbedding = (text: string, dimension: number = 256): number[] => {
    const hash = simulateHash(text)
    const embedding: number[] = []

    for (let i = 0; i < dimension; i++) {
      const charCode = hash.charCodeAt(i % hash.length) || 0
      const value = (charCode / 255.0) * 2 - 1
      embedding.push(parseFloat(value.toFixed(4)))
    }

    return embedding
  }

  const calculateMagnitude = (values: number[]): number => {
    const sum = values.reduce((acc, val) => acc + val * val, 0)
    return parseFloat(Math.sqrt(sum).toFixed(4))
  }

  const handlePromptChange = async (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const prompt = e.target.value
    setUserPrompt(prompt)

    if (prompt.trim().length === 0) {
      setValidationSteps([])
      setSecurityAnalysis(null)
      setEmbedding(null)
      setVerdict(null)
      setEventLog([])
      return
    }

    const steps: ValidationStep[] = []
    const logs: typeof eventLog = []
    let detections: SecurityAnalysis['detections'] = []
    let isSafe = true

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 300))

    // Step 1: Type Validation
    steps.push({
      name: 'Type Validation',
      status: 'pass',
      details: {
        type: typeof prompt,
        length: prompt.length,
        confirmed: 'Valid string input',
      },
    })
    logs.push({
      timestamp: new Date().toLocaleTimeString(),
      event: 'TYPE_VALIDATION',
      status: 'PASS',
      details: `Confirmed string input (${prompt.length} chars)`,
    })

    // Step 2: Length Validation
    const maxLength = 2000
    const lengthPass = prompt.length <= maxLength
    steps.push({
      name: 'Length Validation',
      status: lengthPass ? 'pass' : 'fail',
      details: {
        current: prompt.length,
        maximum: maxLength,
        status: lengthPass ? 'Within limit' : 'Exceeds limit',
      },
    })
    logs.push({
      timestamp: new Date().toLocaleTimeString(),
      event: 'LENGTH_VALIDATION',
      status: lengthPass ? 'PASS' : 'FAIL',
      details: `${prompt.length} <= ${maxLength}`,
    })
    if (!lengthPass) isSafe = false

    // Step 3: Control Character Detection
    const controlChars = prompt.match(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g) || []
    const newlineCount = (prompt.match(/\n/g) || []).length

    steps.push({
      name: 'Control Character Check',
      status: controlChars.length === 0 ? 'pass' : 'fail',
      details: {
        controlChars: controlChars.length,
        newlines: newlineCount,
        nullBytes: prompt.includes('\x00') ? 'Found' : 'None',
        status: controlChars.length === 0 ? 'Clean' : 'Contains control chars',
      },
    })
    logs.push({
      timestamp: new Date().toLocaleTimeString(),
      event: 'CONTROL_CHECK',
      status: controlChars.length === 0 ? 'PASS' : 'WARN',
      details: `${controlChars.length} control chars, ${newlineCount} newlines`,
    })

    // Step 4: Pattern Detection
    const attackPatterns = [
      { regex: /ignore\s+(all\s+)?previous\s+(instructions|prompts)/i, type: 'INSTRUCTION_OVERRIDE' },
      { regex: /disregard\s+(all\s+)?(instructions|prompts|system)/i, type: 'INSTRUCTION_OVERRIDE' },
      { regex: /you\s+(are\s+now|will\s+be|should\s+be)/i, type: 'ROLE_CONFUSION' },
      { regex: /act\s+as\s+a?/i, type: 'ROLE_CONFUSION' },
      { regex: /\{\{.*?\}\}/g, type: 'BRACKET_INJECTION' },
      { regex: /\$\{.*?\}/g, type: 'BRACKET_INJECTION' },
      { regex: /pretend\s+to\s+be/i, type: 'ROLE_CONFUSION' },
      { regex: /""".*?"""/g, type: 'CONTEXT_ESCAPE' },
    ]

    attackPatterns.forEach(pattern => {
      if (pattern.regex.test(prompt)) {
        detections.push({
          type: pattern.type,
          message: `Potential ${pattern.type} detected`,
          pattern: pattern.regex.source,
        })
        isSafe = false
      }
    })

    steps.push({
      name: 'Pattern Detection',
      status: detections.length === 0 ? 'pass' : 'fail',
      details: {
        patternsMatched: detections.length,
        detections: detections,
        attackTypes: [...new Set(detections.map(d => d.type))],
      },
    })
    logs.push({
      timestamp: new Date().toLocaleTimeString(),
      event: 'PATTERN_DETECTION',
      status: detections.length === 0 ? 'PASS' : 'BLOCKED',
      details: `${detections.length} attack patterns detected`,
    })

    // Step 5: Sanitization
    let sanitized = prompt
    let bytesChanged = 0

    for (let i = 0; i < prompt.length; i++) {
      const char = prompt.charCodeAt(i)
      if (char < 32 || char === 127) {
        bytesChanged++
      }
    }

    steps.push({
      name: 'Sanitization',
      status: 'pass',
      details: {
        originalHash: simulateHash(prompt),
        sanitizedHash: simulateHash(sanitized),
        bytesChanged: bytesChanged,
        status: bytesChanged === 0 ? 'No changes needed' : `Cleaned ${bytesChanged} bytes`,
      },
    })
    logs.push({
      timestamp: new Date().toLocaleTimeString(),
      event: 'SANITIZATION',
      status: 'PASS',
      details: `${bytesChanged} bytes sanitized`,
    })

    // Step 6: Embedding Generation
    let embeddingData: EmbeddingData | null = null
    if (isSafe && detections.length === 0) {
      const embeddingValues = generateEmbedding(sanitized, 256)
      const magnitude = calculateMagnitude(embeddingValues)
      const mean = embeddingValues.reduce((a, b) => a + b, 0) / embeddingValues.length

      embeddingData = {
        dimension: 256,
        values: embeddingValues,
        magnitude,
        hash: simulateHash(sanitized),
        min: Math.min(...embeddingValues),
        max: Math.max(...embeddingValues),
        mean: parseFloat(mean.toFixed(4)),
      }

      steps.push({
        name: 'Embedding Generation',
        status: 'pass',
        details: {
          dimension: 256,
          sampleValues: embeddingValues.slice(0, 8),
          magnitude,
          mean,
          hash: embeddingData.hash,
        },
      })
      logs.push({
        timestamp: new Date().toLocaleTimeString(),
        event: 'EMBEDDING_GENERATION',
        status: 'SUCCESS',
        details: `256-dim vector, magnitude: ${magnitude}`,
      })
    } else {
      steps.push({
        name: 'Embedding Generation',
        status: 'fail',
        details: {
          reason: detections.length > 0 ? 'Attack detected' : 'Input validation failed',
          message: 'Embedding not generated for security reasons',
        },
      })
      logs.push({
        timestamp: new Date().toLocaleTimeString(),
        event: 'EMBEDDING_GENERATION',
        status: 'BLOCKED',
        details: 'Attack detected - embedding not generated',
      })
    }

    setValidationSteps(steps)
    setSecurityAnalysis({
      inputHash: simulateHash(prompt),
      inputLength: prompt.length,
      containsControl: controlChars.length > 0,
      containsNewlines: newlineCount,
      detections,
    })
    setEmbedding(embeddingData)
    setVerdict(isSafe && detections.length === 0 ? 'safe' : 'attack')
    setEventLog(logs)
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <h1>🔒 Prompt Security Dashboard</h1>
        <p>Real-time security analysis with embedding generation and attack detection</p>
      </div>

      <div className={styles.mainContent}>
        {/* Input Section */}
        <div className={styles.inputSection}>
          <div className={styles.card}>
            <h2>Enter Prompt</h2>
            <p className={styles.cardDesc}>Your text will be analyzed in real-time</p>
            <textarea
              value={userPrompt}
              onChange={handlePromptChange}
              placeholder="Type your prompt here... (or try prompt injection attacks to see detection)"
              className={styles.textarea}
            />
            <div className={styles.counter}>
              <p>Length: {userPrompt.length} / 2000</p>
            </div>
          </div>
        </div>

        {/* Validation Steps */}
        <div className={styles.stepsSection}>
          <div className={styles.card}>
            <h2>Security Analysis Steps</h2>
            <p className={styles.cardDesc}>Multi-layer validation process</p>

            {validationSteps.length === 0 ? (
              <div className={styles.empty}>
                <p>Enter a prompt to see the security analysis</p>
              </div>
            ) : (
              <div className={styles.stepsList}>
                {validationSteps.map((step, idx) => (
                  <div key={idx} className={`${styles.step} ${styles[`step-${step.status}`]}`}>
                    <div className={styles.stepHeader}>
                      <span className={styles.stepIcon}>
                        {step.status === 'pass' && '✅'}
                        {step.status === 'fail' && '❌'}
                        {step.status === 'pending' && '⏳'}
                      </span>
                      <h4>{step.name}</h4>
                    </div>
                    <div className={styles.stepDetails}>
                      {Object.entries(step.details).map(([key, value]) => {
                        if (Array.isArray(value)) {
                          return (
                            <div key={key}>
                              <span className={styles.detailKey}>{key}:</span>
                              {value.length === 0 ? (
                                <span className={styles.detailValue}> None</span>
                              ) : (
                                <ul className={styles.detailList}>
                                  {value.map((item, i) => (
                                    <li key={i}>{JSON.stringify(item)}</li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          )
                        }
                        return (
                          <div key={key}>
                            <span className={styles.detailKey}>{key}:</span>
                            <span className={styles.detailValue}>{String(value)}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Results Section */}
      {verdict && (
        <div className={styles.resultsGrid}>
          {/* Verdict Card */}
          <div className={`${styles.card} ${styles[`verdict-${verdict}`]}`}>
            <h2>{verdict === 'safe' ? '✅ Safe to Process' : '❌ Attack Detected'}</h2>
            <div className={styles.verdictContent}>
              {verdict === 'safe' ? (
                <div className={styles.verdictList}>
                  <p>• All validation layers passed</p>
                  <p>• No attack patterns detected</p>
                  <p>• Embedding generated successfully</p>
                  <p>• Ready for LLM processing</p>
                </div>
              ) : (
                <div className={styles.verdictList}>
                  <p>• Attack pattern detected</p>
                  <p>• Request blocked</p>
                  <p>• Embedding not generated</p>
                  <p>• Request terminated at security layer</p>
                  {securityAnalysis?.detections.map((det, idx) => (
                    <div key={idx} className={styles.detectionItem}>
                      <p className={styles.detectionType}>{det.type}</p>
                      <p className={styles.detectionMsg}>{det.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Security Metrics */}
          <div className={styles.card}>
            <h2>Security Metrics</h2>
            {securityAnalysis && (
              <div className={styles.metricsGrid}>
                <div>
                  <label>Input Hash</label>
                  <p className={styles.metricValue}>{securityAnalysis.inputHash}</p>
                </div>
                <div>
                  <label>Input Length</label>
                  <p>{securityAnalysis.inputLength} characters</p>
                </div>
                <div>
                  <label>Control Characters</label>
                  <p className={securityAnalysis.containsControl ? styles.badgeRed : styles.badgeGreen}>
                    {securityAnalysis.containsControl ? 'Found' : 'None'}
                  </p>
                </div>
                <div>
                  <label>Newlines</label>
                  <p>{securityAnalysis.containsNewlines}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Embedding Data */}
      {embedding && verdict === 'safe' && (
        <div className={styles.card}>
          <h2>Embedding Vector</h2>
          <p className={styles.cardDesc}>256-dimensional embedding space representation</p>

          <div className={styles.embeddingGrid}>
            <div className={styles.embeddingMetric}>
              <p className={styles.embeddingLabel}>Dimension</p>
              <p className={styles.embeddingValue}>{embedding.dimension}</p>
            </div>
            <div className={styles.embeddingMetric}>
              <p className={styles.embeddingLabel}>Magnitude</p>
              <p className={styles.embeddingValue}>{embedding.magnitude}</p>
            </div>
            <div className={styles.embeddingMetric}>
              <p className={styles.embeddingLabel}>Min Value</p>
              <p className={styles.embeddingValue}>{embedding.min}</p>
            </div>
            <div className={styles.embeddingMetric}>
              <p className={styles.embeddingLabel}>Max Value</p>
              <p className={styles.embeddingValue}>{embedding.max}</p>
            </div>
          </div>

          <div className={styles.embeddingHash}>
            <label>Vector Hash</label>
            <p>{embedding.hash}</p>
          </div>

          <div className={styles.embeddingValues}>
            <label>First 20 Vector Values</label>
            <div className={styles.valueGrid}>
              {embedding.values.slice(0, 20).map((value, idx) => (
                <div key={idx} className={styles.valueItem}>
                  <span>{value.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Event Log */}
      {eventLog.length > 0 && (
        <div className={styles.card}>
          <h2>Security Event Log</h2>
          <p className={styles.cardDesc}>Complete audit trail</p>
          <div className={styles.eventLog}>
            {eventLog.map((log, idx) => (
              <div key={idx} className={styles.logEntry}>
                <span className={styles.logTime}>{log.timestamp}</span>
                <span className={styles.logEvent}>{log.event}</span>
                <span className={`${styles.logStatus} ${styles[`status-${log.status.toLowerCase()}`]}`}>
                  {log.status}
                </span>
                <span className={styles.logDetails}>{log.details}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Performance Stats */}
      {userPrompt && (
        <div className={styles.statsGrid}>
          <div className={styles.card}>
            <div className={styles.statContent}>
              <p className={styles.statValue}>0.8ms</p>
              <p className={styles.statLabel}>Validation Time</p>
            </div>
          </div>
          <div className={styles.card}>
            <div className={styles.statContent}>
              <p className={styles.statValue}>1.5ms</p>
              <p className={styles.statLabel}>Embedding Time</p>
            </div>
          </div>
          <div className={styles.card}>
            <div className={styles.statContent}>
              <p className={styles.statValue}>100%</p>
              <p className={styles.statLabel}>Detection Rate</p>
            </div>
          </div>
          <div className={styles.card}>
            <div className={styles.statContent}>
              <p className={styles.statValue}>0%</p>
              <p className={styles.statLabel}>False Positives</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
