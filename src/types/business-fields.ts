import type { FieldType } from './index'

export interface BusinessFieldDef {
  key: string
  label: string
  type: FieldType
  group: string
  defaultProps: Record<string, any>
}

const businessFields: BusinessFieldDef[] = [
  // ── 基础信息 ──────────────────────────────────
  {
    key: 'receiptTitle',
    label: '票据名称',
    type: 'text',
    group: '基础信息',
    defaultProps: { content: '结账单', fontSize: 20, bold: true, align: 'center', color: '#000000', inverseColor: false, marginTop: 4, marginBottom: 4 },
  },
  {
    key: 'storeName',
    label: '店铺名称',
    type: 'text',
    group: '基础信息',
    defaultProps: { content: '川味小馆', fontSize: 16, bold: true, align: 'center', color: '#000000', inverseColor: false, marginTop: 0, marginBottom: 4 },
  },
  {
    key: 'tableNo',
    label: '桌号',
    type: 'kv',
    group: '基础信息',
    defaultProps: { label: '桌号', valueKey: 'tableNo', fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'reservePhone',
    label: '预定人电话',
    type: 'maskedKv',
    group: '基础信息',
    defaultProps: { label: '预定人电话', valueKey: 'phone', masked: true, fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'reserveName',
    label: '预定人姓名',
    type: 'maskedKv',
    group: '基础信息',
    defaultProps: { label: '预定人', valueKey: 'reserveName', masked: true, fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'guestCount',
    label: '人数',
    type: 'kv',
    group: '基础信息',
    defaultProps: { label: '人数', valueKey: 'guestCount', fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'orderType',
    label: '类型',
    type: 'kv',
    group: '基础信息',
    defaultProps: { label: '类型', valueKey: 'orderType', fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'checkoutTime',
    label: '结账时间',
    type: 'kv',
    group: '基础信息',
    defaultProps: { label: '结账时间', valueKey: 'checkoutTime', fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'cashier',
    label: '收银员',
    type: 'kv',
    group: '基础信息',
    defaultProps: { label: '收银员', valueKey: 'cashier', fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'member',
    label: '会员',
    type: 'maskedKv',
    group: '基础信息',
    defaultProps: { label: '会员', valueKey: 'memberPhone', masked: true, fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'orderNo',
    label: '单号',
    type: 'kv',
    group: '基础信息',
    defaultProps: { label: '单号', valueKey: 'orderNo', fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'tableRemark',
    label: '开台备注',
    type: 'kv',
    group: '基础信息',
    defaultProps: { label: '开台备注', valueKey: 'tableRemark', fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'orderSource',
    label: '订单来源',
    type: 'kv',
    group: '基础信息',
    defaultProps: { label: '订单来源', valueKey: 'orderSource', fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },

  // ── 菜品信息 ──────────────────────────────────
  {
    key: 'dishTable',
    label: '菜品',
    type: 'dishTable',
    group: '菜品信息',
    defaultProps: {
      columns: [
        { key: 'name', label: '品项', visible: true },
        { key: 'price', label: '单价', visible: true },
        { key: 'quantity', label: '数量', visible: true },
        { key: 'subtotal', label: '小计', visible: true },
        { key: 'discountPrice', label: '优惠价', visible: true },
        { key: 'memberPrice', label: '会员价', visible: true },
      ],
      showHeader: true,
      isExtraInfo: false,
      marginTop: 4,
      marginBottom: 4,
    },
  },
  {
    key: 'dishRemark',
    label: '菜品备注',
    type: 'kv',
    group: '菜品信息',
    defaultProps: { label: '菜品备注', valueKey: 'dishRemark', fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'quantityTotal',
    label: '数量合计',
    type: 'kv',
    group: '菜品信息',
    defaultProps: { label: '数量合计', valueKey: 'quantityTotal', fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'orderPriceSummary',
    label: '订单价格',
    type: 'kvList',
    group: '菜品信息',
    defaultProps: {
      items: [
        { label: '菜品价格合计', valueKey: 'dishPriceTotal' },
        { label: '服务费合计', valueKey: 'serviceFeeTotal' },
        { label: '订单金额', valueKey: 'orderAmount' },
        { label: '可开票金额', valueKey: 'invoiceableAmount' },
      ],
      marginTop: 4,
      marginBottom: 4,
    },
  },
  {
    key: 'returnedDishes',
    label: '已退菜品',
    type: 'table',
    group: '菜品信息',
    defaultProps: {
      columns: [
        { key: 'name', label: '已退菜品', visible: true },
        { key: 'quantity', label: '数量', visible: true },
      ],
      showHeader: true,
      marginTop: 4,
      marginBottom: 4,
    },
  },

  // ── 结算信息 ──────────────────────────────────
  {
    key: 'payableInfo',
    label: '应付信息',
    type: 'kvList',
    group: '结算信息',
    defaultProps: {
      items: [
        { label: '现金优惠', valueKey: 'cashDiscount' },
        { label: '抹零', valueKey: 'roundOff' },
        { label: '应付金额', valueKey: 'payableAmount' },
      ],
      marginTop: 4,
      marginBottom: 4,
    },
  },
  {
    key: 'paymentInfo',
    label: '支付信息',
    type: 'kvList',
    group: '结算信息',
    defaultProps: {
      items: [
        { label: '现金支付', valueKey: 'cashPayment' },
        { label: '找零-现金退款', valueKey: 'cashChange' },
        { label: '支付合计', valueKey: 'paymentTotal' },
      ],
      marginTop: 4,
      marginBottom: 4,
    },
  },
  {
    key: 'creditDetail',
    label: '挂账详情',
    type: 'kvList',
    group: '结算信息',
    defaultProps: {
      items: [
        { label: '挂账详情', valueKey: 'creditDetail' },
        { label: '挂账金额', valueKey: 'creditAmount' },
        { label: '挂账类型', valueKey: 'creditType' },
        { label: '挂账人', valueKey: 'creditPerson' },
        { label: '挂账企业', valueKey: 'creditCompany' },
        { label: '签字', valueKey: 'creditSignature' },
      ],
      marginTop: 4,
      marginBottom: 4,
    },
  },

  // ── 底栏 ──────────────────────────────────────
  {
    key: 'orderCreator',
    label: '下单人',
    type: 'kv',
    group: '底栏',
    defaultProps: { label: '下单人', valueKey: 'orderCreator', fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'orderTime',
    label: '下单时间',
    type: 'kv',
    group: '底栏',
    defaultProps: { label: '下单时间', valueKey: 'orderTime', fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'printPerson',
    label: '打印人',
    type: 'kv',
    group: '底栏',
    defaultProps: { label: '打印人', valueKey: 'printPerson', fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'printTime',
    label: '打印时间',
    type: 'kv',
    group: '底栏',
    defaultProps: { label: '打印时间', valueKey: 'printTime', fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'invoiceQR',
    label: '发票二维码',
    type: 'qrcode',
    group: '底栏',
    defaultProps: { size: 50, contentKey: 'invoiceQRContent', marginTop: 4, marginBottom: 4 },
  },
  {
    key: 'storeAddress',
    label: '门店地址',
    type: 'kv',
    group: '底栏',
    defaultProps: { label: '门店地址', valueKey: 'storeAddress', fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'storePhone',
    label: '门店电话',
    type: 'kv',
    group: '底栏',
    defaultProps: { label: '门店电话', valueKey: 'storePhone', fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'orderDetailQR',
    label: '订单详情二维码',
    type: 'qrcode',
    group: '底栏',
    defaultProps: { size: 50, contentKey: 'orderDetailQRContent', marginTop: 4, marginBottom: 4 },
  },

  // ── 其他 ──────────────────────────────────────
  {
    key: 'customDivider',
    label: '分割线',
    type: 'divider',
    group: '其他',
    defaultProps: { lineWidth: 1, lineColor: '#000000', lineStyle: 'solid', marginTop: 8, marginBottom: 8 },
  },
  {
    key: 'customText',
    label: '自定义文字',
    type: 'text',
    group: '其他',
    defaultProps: { content: '自定义文字', fontSize: 12, color: '#000000', align: 'left', bold: false, inverseColor: false, marginTop: 2, marginBottom: 2 },
  },
  {
    key: 'customImage',
    label: '自定义图片',
    type: 'image',
    group: '其他',
    defaultProps: { src: '', stretch: false, color: '#000000', width: 60, height: 60, marginTop: 4, marginBottom: 4 },
  },
]

export interface BusinessFieldGroup {
  label: string
  fields: BusinessFieldDef[]
}

export function getBusinessFieldGroups(): BusinessFieldGroup[] {
  const groupMap = new Map<string, BusinessFieldDef[]>()
  for (const field of businessFields) {
    if (!groupMap.has(field.group)) {
      groupMap.set(field.group, [])
    }
    groupMap.get(field.group)!.push(field)
  }
  return Array.from(groupMap.entries()).map(([label, fields]) => ({ label, fields }))
}

export function getBusinessFieldDef(key: string): BusinessFieldDef | undefined {
  return businessFields.find((f) => f.key === key)
}
