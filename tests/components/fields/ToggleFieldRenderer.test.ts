import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ToggleFieldRenderer from '@/components/fields/ToggleFieldRenderer.vue'
import type { LayoutItem } from '@/types'

const baseItem: LayoutItem = {
  id: 'test-toggle-1',
  type: 'toggle',
  props: {
    label: '流水号',
    dataSource: 'transactionNo',
  },
  visible: true,
}

describe('ToggleFieldRenderer', () => {
  it('renders label text', () => {
    const wrapper = mount(ToggleFieldRenderer, { props: { item: baseItem, selected: false } })
    expect(wrapper.text()).toContain('流水号')
  })

  it('renders placeholder value', () => {
    const wrapper = mount(ToggleFieldRenderer, { props: { item: baseItem, selected: false } })
    expect(wrapper.text()).toContain('***')
  })

  it('emits select on click', async () => {
    const wrapper = mount(ToggleFieldRenderer, { props: { item: baseItem, selected: false } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('select')).toHaveLength(1)
  })

  it('applies selected class when selected', () => {
    const wrapper = mount(ToggleFieldRenderer, { props: { item: baseItem, selected: true } })
    expect(wrapper.classes()).toContain('selected')
  })
})
