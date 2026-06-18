import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import DividerFieldRenderer from '../../../src/components/fields/DividerFieldRenderer.vue'
import type { LayoutItem } from '../../../src/types'

const baseItem: LayoutItem = {
  id: 'test-div-1',
  type: 'divider',
  props: {
    lineWidth: 2,
    lineColor: '#333333',
    lineStyle: 'dashed',
    marginTop: 10,
    marginBottom: 10,
  },
  visible: true,
}

describe('DividerFieldRenderer', () => {
  it('renders hr element', () => {
    const wrapper = mount(DividerFieldRenderer, { props: { item: baseItem, selected: false } })
    expect(wrapper.find('hr').exists()).toBe(true)
  })

  it('applies inline border-top-width', () => {
    const wrapper = mount(DividerFieldRenderer, { props: { item: baseItem, selected: false } })
    const hr = wrapper.find('hr')
    expect(hr.attributes('style')).toContain('border-top-width: 2px')
  })

  it('applies inline border-top-color', () => {
    const wrapper = mount(DividerFieldRenderer, { props: { item: baseItem, selected: false } })
    const hr = wrapper.find('hr')
    expect(hr.attributes('style')).toContain('border-top-color: #333333')
  })

  it('applies inline border-top-style', () => {
    const wrapper = mount(DividerFieldRenderer, { props: { item: baseItem, selected: false } })
    const hr = wrapper.find('hr')
    expect(hr.attributes('style')).toContain('border-top-style: dashed')
  })

  it('applies inline margin styles', () => {
    const wrapper = mount(DividerFieldRenderer, { props: { item: baseItem, selected: false } })
    expect(wrapper.attributes('style')).toContain('margin-top: 10px')
    expect(wrapper.attributes('style')).toContain('margin-bottom: 10px')
  })

  it('emits select on click', async () => {
    const wrapper = mount(DividerFieldRenderer, { props: { item: baseItem, selected: false } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('select')).toHaveLength(1)
  })
})
