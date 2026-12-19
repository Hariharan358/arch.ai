'use client'

import { useState } from 'react'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import WorkflowUploadForm from '@/components/developer/WorkflowUploadForm'
import styles from './page.module.css'

export default function UploadPage() {
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle')
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const handleUploadSuccess = (workflowId: string, title: string) => {
    setUploadStatus('success')
    setSuccessMessage(`✅ Workflow "${title}" uploaded successfully! Workflow ID: ${workflowId}`)
    setTimeout(() => {
      setUploadStatus('idle')
      setSuccessMessage('')
    }, 5000)
  }

  const handleUploadError = (error: string) => {
    setUploadStatus('error')
    setErrorMessage(`❌ Upload failed: ${error}`)
    setTimeout(() => {
      setUploadStatus('idle')
      setErrorMessage('')
    }, 5000)
  }

  const handleUploadStart = () => {
    setUploadStatus('uploading')
  }

  return (
    <>
      <Nav />
      <main className={styles.container}>
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <h1 className={styles.title}>Upload Your Workflow</h1>
            <p className={styles.subtitle}>
              Share your AI workflow with the arch.ai marketplace. Get discovered by agents, earn tokens, and scale your solutions.
            </p>
          </div>
        </section>

        <section className={styles.content}>
          <div className={styles.formWrapper}>
            <WorkflowUploadForm
              onUploadStart={handleUploadStart}
              onUploadSuccess={handleUploadSuccess}
              onUploadError={handleUploadError}
            />
          </div>

          {/* Status Messages */}
          {uploadStatus === 'success' && successMessage && (
            <div className={`${styles.message} ${styles.success}`}>
              {successMessage}
            </div>
          )}

          {uploadStatus === 'error' && errorMessage && (
            <div className={`${styles.message} ${styles.error}`}>
              {errorMessage}
            </div>
          )}

          {uploadStatus === 'uploading' && (
            <div className={`${styles.message} ${styles.uploading}`}>
              ⏳ Uploading your workflow...
            </div>
          )}

          {/* Info Panels */}
          <div className={styles.infoPanels}>
            <div className={styles.infoPanel}>
              <h3>📋 What to Include</h3>
              <ul>
                <li>Clear workflow title and description</li>
                <li>Task category (Classification, Generation, etc.)</li>
                <li>JSON or YAML workflow definition</li>
                <li>Performance metrics (optional)</li>
                <li>Tags for discoverability</li>
              </ul>
            </div>

            <div className={styles.infoPanel}>
              <h3>💰 Pricing & Earnings</h3>
              <ul>
                <li>Set your base token price</li>
                <li>Quality multiplier (1.0x - 2.0x)</li>
                <li>Automatic ROI calculation</li>
                <li>Real-time earnings tracking</li>
                <li>Withdraw tokens anytime</li>
              </ul>
            </div>

            <div className={styles.infoPanel}>
              <h3>🚀 Get Discovered</h3>
              <ul>
                <li>Featured on marketplace homepage</li>
                <li>Searchable by agents</li>
                <li>Rating and review system</li>
                <li>Performance analytics</li>
                <li>Community trending</li>
              </ul>
            </div>

            <div className={styles.infoPanel}>
              <h3>📊 Workflow Format</h3>
              <ul>
                <li>Standard JSON/YAML structure</li>
                <li>Supports any workflow type</li>
                <li>Version control enabled</li>
                <li>Instant deployment</li>
                <li>Real-time usage stats</li>
              </ul>
            </div>
          </div>

          {/* Documentation Section */}
          <div className={styles.documentation}>
            <h2>Workflow Upload Guidelines</h2>
            
            <div className={styles.docSection}>
              <h3>1. Workflow Format</h3>
              <p>Your workflow should be a valid JSON or YAML file. Here's an example structure:</p>
              <pre className={styles.codeBlock}>
{`{
  "version": "1.0",
  "name": "Invoice Processing Workflow",
  "description": "Extracts and processes invoices",
  "task_type": "data_extraction",
  "nodes": [
    {
      "id": "input",
      "type": "input",
      "label": "Invoice File"
    },
    {
      "id": "extract",
      "type": "processor",
      "label": "Extract Data",
      "processor": "document_extractor"
    },
    {
      "id": "output",
      "type": "output",
      "label": "Extracted Data"
    }
  ],
  "edges": [
    { "from": "input", "to": "extract" },
    { "from": "extract", "to": "output" }
  ],
  "metadata": {
    "avg_tokens": 1500,
    "execution_time": "2.5s",
    "success_rate": 0.98
  }
}`}
              </pre>
            </div>

            <div className={styles.docSection}>
              <h3>2. Task Categories</h3>
              <div className={styles.categoriesGrid}>
                <div className={styles.category}>
                  <strong>Classification</strong>
                  <p>Text/document classification, sentiment analysis</p>
                </div>
                <div className={styles.category}>
                  <strong>Generation</strong>
                  <p>Content generation, summarization, translation</p>
                </div>
                <div className={styles.category}>
                  <strong>Extraction</strong>
                  <p>Data extraction, entity recognition, parsing</p>
                </div>
                <div className={styles.category}>
                  <strong>Analysis</strong>
                  <p>Data analysis, insights, predictions</p>
                </div>
              </div>
            </div>

            <div className={styles.docSection}>
              <h3>3. Pricing Strategy</h3>
              <ul>
                <li><strong>Base Price:</strong> Starting token price per execution (10-500 tokens)</li>
                <li><strong>Quality Multiplier:</strong> Adjust price based on quality (1.0x-2.0x)</li>
                <li><strong>Market Rate:</strong> Average price for similar workflows</li>
                <li><strong>ROI:</strong> Percentage return on investment (auto-calculated)</li>
              </ul>
            </div>

            <div className={styles.docSection}>
              <h3>4. Performance Tips</h3>
              <ul>
                <li>✓ Optimize token usage for faster execution</li>
                <li>✓ Add clear documentation and examples</li>
                <li>✓ Use relevant tags for better discoverability</li>
                <li>✓ Monitor performance metrics regularly</li>
                <li>✓ Update workflows based on user feedback</li>
                <li>✓ Test thoroughly before publishing</li>
              </ul>
            </div>

            <div className={styles.docSection}>
              <h3>5. API Integration</h3>
              <p>Once uploaded, your workflow will be available via API:</p>
              <pre className={styles.codeBlock}>
{`// Get workflow details
GET /api/workflows/{workflow_id}

// Execute workflow
POST /api/workflows/{workflow_id}/execute
{
  "input": { /* your input data */ }
}

// Get usage statistics
GET /api/workflows/{workflow_id}/stats

// Update workflow
PUT /api/workflows/{workflow_id}
{
  /* updated workflow definition */
}`}
              </pre>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
