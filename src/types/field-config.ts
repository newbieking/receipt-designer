import type { ConfigField, FieldType } from './index'

export const fieldDefaults: Record<FieldType, Record<string, any>> = {
  text: {
    content: '文本内容',
    fontSize: 14,
    color: '#000000',
    align: 'left',
    bold: false,
    marginTop: 0,
    marginBottom: 0,
  },
  divider: {
    lineWidth: 1,
    lineColor: '#000000',
    lineStyle: 'solid',
    marginTop: 8,
    marginBottom: 8,
  },
  toggle: {
    label: '字段',
    dataSource: '',
  },
  image: {
    src: '',
    width: 60,
    height: 60,
  },
  itemList: {
    subFields: [],
    showHeader: true,
    mockData: [],
  },
}

export const fieldSchemas: Record<FieldType, ConfigField[]> = {
  text: [
    { key: 'content', label: '文本内容', type: 'text', default: '文本内容' },
    { key: 'fontSize', label: '字号', type: 'number', min: 8, max: 72, default: 14 },
    { key: 'color', label: '颜色', type: 'color', default: '#000000' },
    {
      key: 'align',
      label: '对齐方式',
      type: 'select',
      options: ['left', 'center', 'right'],
      default: 'left',
    },
    { key: 'bold', label: '加粗', type: 'toggle', default: false },
    { key: 'marginTop', label: '上边距', type: 'number', min: 0, max: 100, default: 0 },
    { key: 'marginBottom', label: '下边距', type: 'number', min: 0, max: 100, default: 0 },
  ],
  divider: [
    { key: 'lineWidth', label: '线宽', type: 'number', min: 1, max: 10, default: 1 },
    { key: 'lineColor', label: '颜色', type: 'color', default: '#000000' },
    {
      key: 'lineStyle',
      label: '线型',
      type: 'select',
      options: ['solid', 'dashed', 'dotted'],
      default: 'solid',
    },
    { key: 'marginTop', label: '上边距', type: 'number', min: 0, max: 100, default: 8 },
    { key: 'marginBottom', label: '下边距', type: 'number', min: 0, max: 100, default: 8 },
  ],
  toggle: [
    { key: 'label', label: '标签', type: 'text', default: '字段' },
    { key: 'dataSource', label: '数据源', type: 'text', default: '' },
  ],
  image: [
    { key: 'src', label: '图片地址', type: 'text', default: '' },
    { key: 'width', label: '宽度', type: 'number', min: 10, max: 300, default: 60 },
    { key: 'height', label: '高度', type: 'number', min: 10, max: 300, default: 60 },
  ],
  itemList: [
    { key: 'showHeader', label: '显示表头', type: 'toggle', default: true },
  ],
}
