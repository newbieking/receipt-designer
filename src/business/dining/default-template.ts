import type { LayoutItem } from '@designer/types'
import { getDefaultProps } from '@designer/utils/fieldRegistry'

export function createDiningDefaultLayout(): LayoutItem[] {
  return [
    { id: crypto.randomUUID(), type: 'image', props: { ...getDefaultProps('image'), src: '', width: 60, height: 60 }, visible: true },
    { id: crypto.randomUUID(), type: 'kv', props: { ...getDefaultProps('kv'), label: '店铺名称', valueKey: 'storeName', fontSize: 20, bold: true, align: 'center' }, visible: true },
    { id: crypto.randomUUID(), type: 'text', props: { ...getDefaultProps('text'), content: 'TEL: 010-12345678', fontSize: 12, align: 'center', color: '#000000' }, visible: true },
    { id: crypto.randomUUID(), type: 'divider', props: { ...getDefaultProps('divider'), lineStyle: 'dashed' }, visible: true },
    { id: crypto.randomUUID(), type: 'kv', props: { ...getDefaultProps('kv'), label: '流水号', valueKey: 'transactionNo' }, visible: true },
    { id: crypto.randomUUID(), type: 'kv', props: { ...getDefaultProps('kv'), label: '下单时间', valueKey: 'orderTime' }, visible: true },
    { id: crypto.randomUUID(), type: 'divider', props: { ...getDefaultProps('divider') }, visible: true },
    { id: crypto.randomUUID(), type: 'table', props: { ...getDefaultProps('table') }, visible: true },
    { id: crypto.randomUUID(), type: 'divider', props: { ...getDefaultProps('divider'), lineStyle: 'dashed' }, visible: true },
    { id: crypto.randomUUID(), type: 'kv', props: { ...getDefaultProps('kv'), label: '支付金额', valueKey: 'totalAmount' }, visible: true },
    { id: crypto.randomUUID(), type: 'maskedKv', props: { ...getDefaultProps('maskedKv'), label: '手机号', valueKey: 'phone', masked: true }, visible: true },
    { id: crypto.randomUUID(), type: 'text', props: { ...getDefaultProps('text'), content: '谢谢惠顾，欢迎再来！', fontSize: 12, align: 'center', marginTop: 10 }, visible: true },
  ]
}
