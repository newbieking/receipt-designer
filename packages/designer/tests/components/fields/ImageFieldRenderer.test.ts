import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ImageFieldRenderer from '../../../src/components/fields/ImageFieldRenderer.vue'
import type { LayoutItem } from '../../../src/types'

const baseItem: LayoutItem = {
  id: 'test-img-1',
  type: 'image',
  props: {
    src: 'https://example.com/logo.png',
    width: 80,
    height: 60,
  },
  visible: true,
}

describe('ImageFieldRenderer', () => {
  it('renders img tag when src is provided', () => {
    const wrapper = mount(ImageFieldRenderer, { props: { item: baseItem, selected: false } })
    const img = wrapper.find('img')
    expect(img.exists()).toBe(true)
    expect(img.attributes('src')).toBe('https://example.com/logo.png')
  })

  it('applies inline width and height styles', () => {
    const wrapper = mount(ImageFieldRenderer, { props: { item: baseItem, selected: false } })
    const img = wrapper.find('img')
    expect(img.attributes('style')).toContain('width: 80px')
    expect(img.attributes('style')).toContain('height: 60px')
  })

  it('shows placeholder when src is empty', () => {
    const item = { ...baseItem, props: { ...baseItem.props, src: '' } }
    const wrapper = mount(ImageFieldRenderer, { props: { item, selected: false } })
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('.placeholder').exists()).toBe(true)
  })

  it('emits select on click', async () => {
    const wrapper = mount(ImageFieldRenderer, { props: { item: baseItem, selected: false } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('select')).toHaveLength(1)
  })
})
