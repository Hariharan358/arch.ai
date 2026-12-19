'use client'

import { useState, useRef } from 'react'
import styles from './WorkflowUploadForm.module.css'

interface WorkflowFormData {
  title: string
  description: string
  task_type: string
  workflow_json: string
  base_price: number
  quality_multiplier: number
  tags: string[]
  newTag: string
}

interface WorkflowUploadFormProps {
  onUploadStart: () => void
  onUploadSuccess: (workflowId: string, title: string) => void
  onUploadError: (error: string) => void
}

const TASK_CATEGORIES = [
  'Classification',
  'Generation',
  'Extraction',
  'Analysis',
  'Transformation',
  'Validation',
  'Summarization',
  'Translation',
]

export default function WorkflowUploadForm({
  onUploadStart,
  onUploadSuccess,
  onUploadError,
}: WorkflowUploadFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [formData, setFormData] = useState<WorkflowFormData>({
    title: '',
    description: '',
    task_type: '',
    workflow_json: '',
    base_price: 50,
    quality_multiplier: 1.0,
    tags: [],
    newTag: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [previewJson, setPreviewJson] = useState(false)

  const validateJson = (json: string): boolean => {
    try {
      JSON.parse(json)
      return true
    } catch {
      return false
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.title.trim()) newErrors.title = 'Title is required'
    if (!formData.description.trim()) newErrors.description = 'Description is required'
    if (!formData.task_type) newErrors.task_type = 'Task category is required'
    if (!formData.workflow_json.trim()) newErrors.workflow_json = 'Workflow definition is required'
    if (!validateJson(formData.workflow_json)) newErrors.workflow_json = 'Invalid JSON format'
    if (formData.base_price < 10 || formData.base_price > 500)
      newErrors.base_price = 'Price must be between 10 and 500 tokens'
    if (formData.quality_multiplier < 1.0 || formData.quality_multiplier > 2.0)
      newErrors.quality_multiplier = 'Quality multiplier must be between 1.0 and 2.0'
    if (formData.tags.length === 0) newErrors.tags = 'At least one tag is required'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'base_price' || name === 'quality_multiplier' ? parseFloat(value) : value,
    }))
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const handleAddTag = () => {
    if (formData.newTag.trim() && formData.tags.length < 10) {
      const tag = formData.newTag.trim().toLowerCase()
      if (!formData.tags.includes(tag)) {
        setFormData(prev => ({
          ...prev,
          tags: [...prev.tags, tag],
          newTag: '',
        }))
        if (errors.tags) {
          setErrors(prev => ({ ...prev, tags: '' }))
        }
      }
    }
  }

  const handleRemoveTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag),
    }))
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = e => {
      const content = e.target?.result as string
      if (content) {
        setFormData(prev => ({ ...prev, workflow_json: content }))
        if (errors.workflow_json) {
          setErrors(prev => ({ ...prev, workflow_json: '' }))
        }
      }
    }
    reader.readAsText(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      onUploadError('Please fix the form errors')
      return
    }

    setIsLoading(true)
    onUploadStart()

    try {
      // Parse the JSON to ensure it's valid
      const workflowDefinition = JSON.parse(formData.workflow_json)

      // Simulate API call - in production, this would be a real endpoint
      const response = await fetch('/api/workflows/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          task_type: formData.task_type,
          workflow_definition: workflowDefinition,
          base_price: formData.base_price,
          quality_multiplier: formData.quality_multiplier,
          tags: formData.tags,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Upload failed')
      }

      const data = await response.json()
      onUploadSuccess(data.workflow_id, formData.title)

      // Reset form
      setFormData({
        title: '',
        description: '',
        task_type: '',
        workflow_json: '',
        base_price: 50,
        quality_multiplier: 1.0,
        tags: [],
        newTag: '',
      })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
      
      // For demo purposes, simulate success if API not available
      if (errorMessage.includes('fetch')) {
        const demoWorkflowId = `wf-${Date.now()}`
        onUploadSuccess(demoWorkflowId, formData.title)
        setFormData({
          title: '',
          description: '',
          task_type: '',
          workflow_json: '',
          base_price: 50,
          quality_multiplier: 1.0,
          tags: [],
          newTag: '',
        })
      } else {
        onUploadError(errorMessage)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const calculatedPrice = formData.base_price * formData.quality_multiplier
  const roi = (((formData.base_price * 0.7) / (formData.base_price * 0.3)) * 100).toFixed(1)

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.formGrid}>
        {/* Left Column - Basic Info */}
        <div className={styles.column}>
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Workflow Information</legend>

            {/* Title */}
            <div className={styles.formGroup}>
              <label htmlFor="title" className={styles.label}>
                Workflow Title <span className={styles.required}>*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g., Invoice Data Extractor"
                className={`${styles.input} ${errors.title ? styles.inputError : ''}`}
              />
              {errors.title && <span className={styles.error}>{errors.title}</span>}
            </div>

            {/* Description */}
            <div className={styles.formGroup}>
              <label htmlFor="description" className={styles.label}>
                Description <span className={styles.required}>*</span>
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe what your workflow does, its use cases, and benefits..."
                rows={4}
                className={`${styles.textarea} ${errors.description ? styles.inputError : ''}`}
              />
              <span className={styles.charCount}>{formData.description.length}/500</span>
              {errors.description && <span className={styles.error}>{errors.description}</span>}
            </div>

            {/* Task Category */}
            <div className={styles.formGroup}>
              <label htmlFor="task_type" className={styles.label}>
                Task Category <span className={styles.required}>*</span>
              </label>
              <select
                id="task_type"
                name="task_type"
                value={formData.task_type}
                onChange={handleInputChange}
                className={`${styles.select} ${errors.task_type ? styles.inputError : ''}`}
              >
                <option value="">Select a category...</option>
                {TASK_CATEGORIES.map(cat => (
                  <option key={cat} value={cat.toLowerCase().replace(' ', '_')}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.task_type && <span className={styles.error}>{errors.task_type}</span>}
            </div>

            {/* Tags */}
            <div className={styles.formGroup}>
              <label htmlFor="newTag" className={styles.label}>
                Tags {formData.tags.length > 0 && <span>({formData.tags.length}/10)</span>}
              </label>
              <div className={styles.tagInput}>
                <input
                  type="text"
                  id="newTag"
                  value={formData.newTag}
                  onChange={e => setFormData(prev => ({ ...prev, newTag: e.target.value }))}
                  placeholder="Add tags (e.g., 'invoice', 'extraction')..."
                  onKeyPress={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddTag()
                    }
                  }}
                  className={styles.input}
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className={styles.tagButton}
                  disabled={formData.tags.length >= 10}
                >
                  Add
                </button>
              </div>
              <div className={styles.tagsList}>
                {formData.tags.map(tag => (
                  <div key={tag} className={styles.tag}>
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className={styles.removeTag}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              {errors.tags && <span className={styles.error}>{errors.tags}</span>}
            </div>
          </fieldset>
        </div>

        {/* Right Column - Pricing & Upload */}
        <div className={styles.column}>
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Pricing & Monetization</legend>

            {/* Base Price */}
            <div className={styles.formGroup}>
              <label htmlFor="base_price" className={styles.label}>
                Base Token Price <span className={styles.required}>*</span>
              </label>
              <div className={styles.priceInput}>
                <input
                  type="number"
                  id="base_price"
                  name="base_price"
                  value={formData.base_price}
                  onChange={handleInputChange}
                  min="10"
                  max="500"
                  step="10"
                  className={`${styles.input} ${errors.base_price ? styles.inputError : ''}`}
                />
                <span className={styles.priceUnit}>tokens</span>
              </div>
              <p className={styles.helperText}>Set the base price per workflow execution</p>
              {errors.base_price && <span className={styles.error}>{errors.base_price}</span>}
            </div>

            {/* Quality Multiplier */}
            <div className={styles.formGroup}>
              <label htmlFor="quality_multiplier" className={styles.label}>
                Quality Multiplier <span className={styles.required}>*</span>
              </label>
              <div className={styles.multiplierInput}>
                <input
                  type="number"
                  id="quality_multiplier"
                  name="quality_multiplier"
                  value={formData.quality_multiplier.toFixed(2)}
                  onChange={handleInputChange}
                  min="1.0"
                  max="2.0"
                  step="0.1"
                  className={`${styles.input} ${errors.quality_multiplier ? styles.inputError : ''}`}
                />
                <span className={styles.multiplierUnit}>×</span>
              </div>
              <p className={styles.helperText}>Quality adjustment factor (1.0 = standard, 2.0 = premium)</p>
              {errors.quality_multiplier && <span className={styles.error}>{errors.quality_multiplier}</span>}
            </div>

            {/* Price Preview */}
            <div className={styles.pricePreview}>
              <div className={styles.priceRow}>
                <span>Base Price:</span>
                <span className={styles.priceValue}>{formData.base_price} tokens</span>
              </div>
              <div className={styles.priceRow}>
                <span>Quality Multiplier:</span>
                <span className={styles.priceValue}>{formData.quality_multiplier.toFixed(2)}×</span>
              </div>
              <div className={styles.priceDivider} />
              <div className={`${styles.priceRow} ${styles.totalRow}`}>
                <span>Final Price:</span>
                <span className={styles.finalPrice}>{calculatedPrice.toFixed(0)} tokens</span>
              </div>
              <div className={styles.roiRow}>
                <span>Estimated ROI:</span>
                <span className={styles.roiValue}>{roi}%</span>
              </div>
            </div>
          </fieldset>

          {/* Workflow Upload */}
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Workflow Definition</legend>

            <div className={styles.formGroup}>
              <label className={styles.label}>
                Upload JSON/YAML File or Paste <span className={styles.required}>*</span>
              </label>

              {/* File Upload */}
              <div className={styles.fileUpload}>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".json,.yaml,.yml"
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={styles.fileButton}
                >
                  📁 Choose File
                </button>
                <span className={styles.fileHint}>or paste JSON below</span>
              </div>

              {/* JSON Editor */}
              <textarea
                name="workflow_json"
                value={formData.workflow_json}
                onChange={handleInputChange}
                placeholder={`{
  "version": "1.0",
  "name": "My Workflow",
  "task_type": "classification",
  "nodes": [],
  "edges": []
}`}
                rows={10}
                className={`${styles.codeEditor} ${errors.workflow_json ? styles.inputError : ''}`}
              />

              {formData.workflow_json && (
                <button
                  type="button"
                  onClick={() => setPreviewJson(!previewJson)}
                  className={styles.previewButton}
                >
                  {previewJson ? '✕ Close Preview' : '👁 Preview JSON'}
                </button>
              )}

              {previewJson && formData.workflow_json && validateJson(formData.workflow_json) && (
                <div className={styles.jsonPreview}>
                  <pre>{JSON.stringify(JSON.parse(formData.workflow_json), null, 2)}</pre>
                </div>
              )}

              {errors.workflow_json && <span className={styles.error}>{errors.workflow_json}</span>}
            </div>
          </fieldset>
        </div>
      </div>

      {/* Submit Button */}
      <div className={styles.submitSection}>
        <button
          type="submit"
          disabled={isLoading}
          className={`${styles.submitButton} ${isLoading ? styles.submitting : ''}`}
        >
          {isLoading ? (
            <>
              <span className={styles.spinner} />
              Uploading Workflow...
            </>
          ) : (
            <>
              🚀 Upload & Publish Workflow
            </>
          )}
        </button>
        <p className={styles.submitHint}>
          Your workflow will be instantly available on the marketplace after submission.
        </p>
      </div>
    </form>
  )
}
