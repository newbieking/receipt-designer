import { describe, it, expect } from 'vitest'
import { generatePrintHTML } from '@designer/utils/generatePrintHTML'
import type { LayoutItem } from '@designer/types'

describe('generatePrintHTML', () => {
  it('returns a single div container', () => {
    const html = generatePrintHTML([])
    expect(html).toMatch(/^<div/)
    expect(html).toMatch(/<\/div>$/)
  })

  it('does not contain <style> tags', () => {
    const layout: LayoutItem[] = [
      { id: '1', type: 'text', props: { content: 'Test', fontSize: 14, color: '#000', align: 'left', bold: false, marginTop: 0, marginBottom: 0 }, visible: true },
    ]
    const html = generatePrintHTML(layout)
    expect(html).not.toContain('<style')
  })

  it('does not contain class attributes', () => {
    const layout: LayoutItem[] = [
      { id: '1', type: 'text', props: { content: 'Test', fontSize: 14, color: '#000', align: 'left', bold: false, marginTop: 0, marginBottom: 0 }, visible: true },
    ]
    const html = generatePrintHTML(layout)
    expect(html).not.toContain('class=')
  })

  it('does not contain <link> tags', () => {
    const html = generatePrintHTML([])
    expect(html).not.toContain('<link')
  })

  it('does not contain <script> tags', () => {
    const html = generatePrintHTML([])
    expect(html).not.toContain('<script')
  })

  it('uses px units for font-size', () => {
    const layout: LayoutItem[] = [
      { id: '1', type: 'text', props: { content: 'Test', fontSize: 16, color: '#000', align: 'left', bold: false, marginTop: 0, marginBottom: 0 }, visible: true },
    ]
    const html = generatePrintHTML(layout)
    expect(html).toContain('font-size:16px')
  })

  it('uses hex color format', () => {
    const layout: LayoutItem[] = [
      { id: '1', type: 'text', props: { content: 'Test', fontSize: 14, color: '#ff0000', align: 'left', bold: false, marginTop: 0, marginBottom: 0 }, visible: true },
    ]
    const html = generatePrintHTML(layout)
    expect(html).toContain('color:#ff0000')
  })

  it('includes receipt width in container', () => {
    const html = generatePrintHTML([], 80)
    expect(html).toContain('width:80mm')
  })

  it('skips hidden fields', () => {
    const layout: LayoutItem[] = [
      { id: '1', type: 'text', props: { content: 'Visible', fontSize: 14, color: '#000', align: 'left', bold: false, marginTop: 0, marginBottom: 0 }, visible: true },
      { id: '2', type: 'text', props: { content: 'Hidden', fontSize: 14, color: '#000', align: 'left', bold: false, marginTop: 0, marginBottom: 0 }, visible: false },
    ]
    const html = generatePrintHTML(layout)
    expect(html).toContain('Visible')
    expect(html).not.toContain('Hidden')
  })

  it('renders all field types without errors', () => {
    const layout: LayoutItem[] = [
      { id: '1', type: 'text', props: { content: 'Text', fontSize: 14, color: '#000', align: 'left', bold: false, marginTop: 0, marginBottom: 0 }, visible: true },
      { id: '2', type: 'divider', props: { lineWidth: 1, lineColor: '#000', lineStyle: 'solid', marginTop: 8, marginBottom: 8 }, visible: true },
      { id: '3', type: 'toggle', props: { label: 'Field', dataSource: '' }, visible: true },
      { id: '4', type: 'image', props: { src: 'https://example.com/img.png', width: 60, height: 60 }, visible: true },
      { id: '5', type: 'itemList', props: { subFields: [], showHeader: true }, visible: true },
    ]
    const html = generatePrintHTML(layout)
    expect(html).toBeTruthy()
    expect(html).toContain('<div')
  })
})
