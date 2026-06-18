export interface MockItem {
  name: string;
  price?: number;
  quantity?: number;
  subtotal?: number;
  isExtra?: boolean;
}

export const defaultMockItems: MockItem[] = [
  { name: '宫保鸡丁（大份）', price: 38.0, quantity: 1, subtotal: 38.0 },
  { name: '加料：珍珠（大份）', quantity: 1, isExtra: true },
  { name: '备注：我是备注', isExtra: true },
  { name: '麻婆豆腐', price: 28.0, quantity: 2, subtotal: 56.0 },
  { name: '米饭', price: 3.0, quantity: 3, subtotal: 9.0 },
  { name: '可乐', price: 5.0, quantity: 2, subtotal: 10.0 },
  { name: '酸辣汤', price: 22.0, quantity: 1, subtotal: 22.0 }
];

export const mockDataSources: Record<string, string> = {
  // 基础信息
  tableNo: 'A08',
  phone: '13812341234',
  reserveName: '张**',
  guestCount: '3人',
  orderType: '堂食',
  checkoutTime: '2026-06-15 13:45:00',
  cashier: '张三',
  memberPhone: '13900001111',
  orderNo: '#0058',
  tableRemark: '靠近窗户',
  orderSource: '美团',
  transactionNo: '20260615001234',
  storeName: '川味小馆',

  // 菜品信息
  dishRemark: '宫保鸡丁少放辣',
  quantityTotal: '8',
  dishPriceTotal: '¥135.00',
  serviceFeeTotal: '¥0.00',
  orderAmount: '¥135.00',
  invoiceableAmount: '¥135.00',

  // 结算信息
  cashDiscount: '¥10.00',
  roundOff: '-¥0.00',
  payableAmount: '¥125.00',
  cashPayment: '¥200.00',
  cashChange: '¥75.00',
  paymentTotal: '¥200.00',
  creditDetail: '',
  creditAmount: '¥0.00',
  creditType: '',
  creditPerson: '',
  creditCompany: '',
  creditSignature: '',

  // 底栏
  orderCreator: '李四',
  orderTime: '2026-06-15 12:30:45',
  printPerson: '王五',
  printTime: '2026-06-15 13:45:10',
  invoiceQRContent: 'https://example.com/invoice/20260615001234',
  storeAddress: '北京市朝阳区xxx路xxx号',
  storePhone: '010-12345678',
  orderDetailQRContent: 'https://example.com/order/0058',

  // 通用
  totalAmount: '¥135.00',
  paymentMethod: '微信支付',
  remark: '不要辣'
};
