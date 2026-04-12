export interface ImageExportConfig {
  format: 'png' | 'svg' | 'jpeg'
  quality?: number
  backgroundColor?: string
  padding?: number
}
