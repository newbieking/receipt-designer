import type { ConfigField } from './index';

export const fieldDefaults: Record<string, Record<string, any>> = {
  text: {
    content: '文本内容',
    fontSize: 12,
    color: '#000000',
    align: 'left',
    bold: false,
    inverseColor: false,
    marginTop: 0,
    marginBottom: 0
  },
  kv: {
    label: '字段',
    valueKey: '',
    fontSize: 12,
    color: '#000000',
    align: 'left',
    bold: false,
    inverseColor: false,
    marginTop: 0,
    marginBottom: 0
  },
  maskedKv: {
    label: '字段',
    valueKey: '',
    masked: false,
    fontSize: 12,
    color: '#000000',
    align: 'left',
    bold: false,
    inverseColor: false,
    marginTop: 0,
    marginBottom: 0
  },
  divider: {
    lineWidth: 1,
    lineColor: '#000000',
    lineStyle: 'solid',
    marginTop: 8,
    marginBottom: 8
  },
  image: {
    src: '',
    stretch: false,
    color: '#000000',
    width: 60,
    height: 60
  },
  qrcode: {
    size: 40,
    contentKey: ''
  },
  table: {
    columns: [
      { key: 'name', label: '名称', visible: true },
      { key: 'price', label: '单价', visible: true },
      { key: 'quantity', label: '数量', visible: true },
      { key: 'subtotal', label: '小计', visible: true }
    ],
    showHeader: true
  },
  kvList: {
    items: []
  }
};

export const fieldSchemas: Record<string, ConfigField[]> = {
  text: [
    { key: 'content', label: '文本内容', type: 'text', default: '文本内容' },
    { key: 'fontSize', label: '字号', type: 'select', options: ['12', '16', '20', '24'], default: 12 },
    { key: 'color', label: '颜色', type: 'select', options: ['#000000', '#ff0000'], default: '#000000' },
    { key: 'align', label: '对齐方式', type: 'select', options: ['left', 'center', 'right'], default: 'left' },
    { key: 'bold', label: '加粗', type: 'toggle', default: false },
    { key: 'inverseColor', label: '反转底色', type: 'toggle', default: false },
    { key: 'marginTop', label: '上边距', type: 'number', min: 0, max: 100, default: 0 },
    { key: 'marginBottom', label: '下边距', type: 'number', min: 0, max: 100, default: 0 }
  ],
  kv: [
    { key: 'label', label: '标签', type: 'text', default: '字段' },
    { key: 'fontSize', label: '字号', type: 'select', options: ['12', '16', '20', '24'], default: 12 },
    { key: 'color', label: '颜色', type: 'select', options: ['#000000', '#ff0000'], default: '#000000' },
    { key: 'align', label: '对齐方式', type: 'select', options: ['left', 'center', 'right'], default: 'left' },
    { key: 'bold', label: '加粗', type: 'toggle', default: false },
    { key: 'inverseColor', label: '反转底色', type: 'toggle', default: false },
    { key: 'marginTop', label: '上边距', type: 'number', min: 0, max: 100, default: 0 },
    { key: 'marginBottom', label: '下边距', type: 'number', min: 0, max: 100, default: 0 }
  ],
  maskedKv: [
    { key: 'label', label: '标签', type: 'text', default: '字段' },
    { key: 'masked', label: '脱敏展示', type: 'toggle', default: false },
    { key: 'fontSize', label: '字号', type: 'select', options: ['12', '16', '20', '24'], default: 12 },
    { key: 'color', label: '颜色', type: 'select', options: ['#000000', '#ff0000'], default: '#000000' },
    { key: 'align', label: '对齐方式', type: 'select', options: ['left', 'center', 'right'], default: 'left' },
    { key: 'bold', label: '加粗', type: 'toggle', default: false },
    { key: 'inverseColor', label: '反转底色', type: 'toggle', default: false },
    { key: 'marginTop', label: '上边距', type: 'number', min: 0, max: 100, default: 0 },
    { key: 'marginBottom', label: '下边距', type: 'number', min: 0, max: 100, default: 0 }
  ],
  divider: [
    { key: 'lineWidth', label: '线宽', type: 'number', min: 1, max: 10, default: 1 },
    { key: 'lineColor', label: '颜色', type: 'color', default: '#000000' },
    { key: 'lineStyle', label: '线型', type: 'select', options: ['solid', 'dashed', 'dotted'], default: 'solid' },
    { key: 'marginTop', label: '上边距', type: 'number', min: 0, max: 100, default: 8 },
    { key: 'marginBottom', label: '下边距', type: 'number', min: 0, max: 100, default: 8 }
  ],
  image: [
    { key: 'src', label: '图片地址', type: 'text', default: '' },
    { key: 'stretch', label: '铺满', type: 'toggle', default: false },
    { key: 'color', label: '颜色', type: 'select', options: ['#000000', '#ff0000'], default: '#000000' },
    { key: 'width', label: '宽度', type: 'number', min: 10, max: 300, default: 60 },
    { key: 'height', label: '高度', type: 'number', min: 10, max: 300, default: 60 }
  ],
  qrcode: [
    { key: 'size', label: '尺寸', type: 'select', options: ['30', '40', '50', '60'], default: 40 }
  ],
  table: [
    { key: 'showHeader', label: '显示表头', type: 'toggle', default: true }
  ],
  kvList: []
};
