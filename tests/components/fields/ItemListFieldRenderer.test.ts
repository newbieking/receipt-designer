import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ItemListFieldRenderer from '@/components/fields/ItemListFieldRenderer.vue'
import type { LayoutItem } from '@/types'

const baseItem: LayoutItem = {
  id: 'test-list-1',
  type: 'itemList',
  props: {
    subFields: [
      { key: 'name', label: '品名', visible: true },
      { key: 'price', label: '单价', visible: true },
      { key: 'quantity', label: '数量', visible: true },
      { key: 'subtotal', label: '小计', visible: true },
    ],
    showHeader: true,
  },
  visible: true,
}

describe('ItemListFieldRenderer', () => {
  it('renders a table', () => {
    const wrapper = mount(ItemListFieldRenderer, { props: { item: baseItem, selected: false } })
    expect(wrapper.find('table').exists()).toBe(true)
  })

  it('renders table header when showHeader is true', () => {
    const wrapper = mount(ItemListFieldRenderer, { props: { item: baseItem, selected: false } })
    expect(wrapper.find('thead').exists()).toBe(true)
  })

  it('hides table header when showHeader is false', () => {
    const item = { ...baseItem, props: { ...baseItem.props, showHeader: false } }
    const wrapper = mount(ItemListFieldRenderer, { props: { item, selected: false } })
    expect(wrapper.find('thead').exists()).toBe(false)
  })

  it('renders mock data rows', () => {
    const wrapper = mount(ItemListFieldRenderer, { props: { item: baseItem, selected: false } })
    const rows = wrapper.findAll('tbody tr')
    expect(rows.length).toBeGreaterThan(0)
  })

  it('emits select on click', async () => {
    const wrapper = mount(ItemListFieldRenderer, { props: { item: baseItem, selected: false } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('select')).toHaveLength(1)
  })

  it('applies selected class when selected', () => {
    const wrapper = mount(ItemListFieldRenderer, { props: { item: baseItem, selected: true } })
    expect(wrapper.classes()).toContain('selected')
  })
})
