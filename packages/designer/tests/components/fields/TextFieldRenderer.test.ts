import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TextFieldRenderer from '../../../src/components/fields/TextFieldRenderer.vue'
import type { LayoutItem } from '../../../src/types'

const baseItem: LayoutItem = {
  id: 'test-1',
  type: 'text',
  props: {
    content: '店铺名称',
    fontSize: 16,
    color: '#ff0000',
    align: 'center',
    bold: true,
    marginTop: 10,
    marginBottom: 5,
  },
  visible: true,
}

describe('TextFieldRenderer', () => {
  it('renders text content', () => {
    const wrapper = mount(TextFieldRenderer, { props: { item: baseItem, selected: false } })
    expect(wrapper.text()).toContain('店铺名称')
  })

  it('applies inline font-size style', () => {
    const wrapper = mount(TextFieldRenderer, { props: { item: baseItem, selected: false } })
    expect(wrapper.attributes('style')).toContain('font-size: 16px')
  })

  it('applies inline color style', () => {
    const wrapper = mount(TextFieldRenderer, { props: { item: baseItem, selected: false } })
    expect(wrapper.attributes('style')).toContain('color: #ff0000')
  })

  it('applies inline text-align style', () => {
    const wrapper = mount(TextFieldRenderer, { props: { item: baseItem, selected: false } })
    expect(wrapper.attributes('style')).toContain('text-align: center')
  })

  it('applies inline font-weight bold', () => {
    const wrapper = mount(TextFieldRenderer, { props: { item: baseItem, selected: false } })
    expect(wrapper.attributes('style')).toContain('font-weight: bold')
  })

  it('applies inline font-weight normal when not bold', () => {
    const item = { ...baseItem, props: { ...baseItem.props, bold: false } }
    const wrapper = mount(TextFieldRenderer, { props: { item, selected: false } })
    expect(wrapper.attributes('style')).toContain('font-weight: normal')
  })

  it('applies inline margin styles', () => {
    const wrapper = mount(TextFieldRenderer, { props: { item: baseItem, selected: false } })
    expect(wrapper.attributes('style')).toContain('margin-top: 10px')
    expect(wrapper.attributes('style')).toContain('margin-bottom: 5px')
  })

  it('emits select on click', async () => {
    const wrapper = mount(TextFieldRenderer, { props: { item: baseItem, selected: false } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('select')).toHaveLength(1)
  })

  it('applies selected class when selected', () => {
    const wrapper = mount(TextFieldRenderer, { props: { item: baseItem, selected: true } })
    expect(wrapper.classes()).toContain('selected')
  })
})
