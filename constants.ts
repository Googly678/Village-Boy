import { Platform, ReturnStatus, AnomalyType, ReturnOrder, Shop } from './types';

// Specific tracking numbers for scan demo
const DEMO_TRACKING_NUMBERS = [
  'YT8822991100', 
  'JD7766554433', 
  'SF1029384756',
  'ZTO99887766',
  'STO55443322'
];

// Helper to generate random orders
const generateMockOrders = (count: number): ReturnOrder[] => {
  const platforms = [Platform.TAOBAO, Platform.PINDUODUO, Platform.JD, Platform.DOUYIN];
  const statuses = [
    ReturnStatus.REQUESTED,
    // ReturnStatus.COLLECTED, // Removed
    ReturnStatus.IN_TRANSIT, 
    ReturnStatus.IN_TRANSIT,
    ReturnStatus.WAITING_FOR_PICKUP,
    ReturnStatus.WAITING_FOR_PICKUP,
    ReturnStatus.REFUNDED, 
    
    // Anomaly States
    ReturnStatus.UNPROCESSED,
    ReturnStatus.UNPROCESSED,
    ReturnStatus.APPEALING,
    ReturnStatus.APPEAL_APPROVED,
    // ReturnStatus.REJECTED // Removed
  ];
  const reasons = ['尺寸不合适', '质量问题', '不喜欢/效果差', '发错货', '少件/漏发', '商品破损'];
  const products = [
    '冬季加绒卫衣', '男士休闲裤', '儿童积木玩具', '无线蓝牙耳机', '不粘锅炒锅', 
    '女士手提包', '运动跑鞋', '纯棉四件套', '家用电吹风', '美妆蛋套装', '智能保温杯', '乳胶枕头'
  ];
  const names = ['张伟', '李娜', '王芳', '刘强', '陈静', '赵雷', '孙梅', '周杰', '吴刚', '郑兰', '林峰', '杨洋'];

  return Array.from({ length: count }).map((_, i) => {
    const platform = platforms[Math.floor(Math.random() * platforms.length)];
    
    // Assign specific tracking numbers to the first few orders for demo purposes
    let tracking = '';
    let status = statuses[Math.floor(Math.random() * statuses.length)];
    let lastLogistics = '物流更新信息...';

    if (i < DEMO_TRACKING_NUMBERS.length) {
      tracking = DEMO_TRACKING_NUMBERS[i];
      // Force specific scenarios for the demo
      if (i === 1) { // JD7766554433 - Simulate an abnormal order (Logistics Stalled)
         status = ReturnStatus.UNPROCESSED;
         lastLogistics = '物流异常滞留超过3天';
      } else if (i === 0) {
         status = ReturnStatus.WAITING_FOR_PICKUP;
         lastLogistics = '已到达【杭州转运中心】，待取货';
      } else {
         // Others are normal in-transit
         status = ReturnStatus.IN_TRANSIT; 
         lastLogistics = '已到达当地派送点';
      }
    } else {
      tracking = `${['SF', 'YT', 'JD', 'ZTO', 'STO'][Math.floor(Math.random() * 5)]}${10000000 + i}`;
      if (status === ReturnStatus.WAITING_FOR_PICKUP) {
        lastLogistics = '已到达目的地网点，待商家取货';
      } else if (status === ReturnStatus.REQUESTED) {
        lastLogistics = '买家已发起退货申请，等待揽收';
      } else if (status === ReturnStatus.REFUNDED) {
         lastLogistics = '商家已确认收货并退款';
      } else if (status === ReturnStatus.APPEALING) {
         lastLogistics = '商家已提交凭证，平台审核中';
      } else if (status === ReturnStatus.APPEAL_APPROVED) {
         lastLogistics = '平台已支持商家主张，无需退款';
      }
    }

    // Determine if it should be flagged as an anomaly based on status
    const isAbnormalStatus = [
      ReturnStatus.UNPROCESSED, 
      ReturnStatus.APPEALING, 
      ReturnStatus.APPEAL_RETURNED, 
      ReturnStatus.APPEAL_APPROVED, 
    ].includes(status);
    
    const isAbnormal = isAbnormalStatus || (Math.random() > 0.9); // Randomly make some normal statuses have historical anomalies

    const price = Math.floor(Math.random() * 450) + 50; // Random price between 50 and 500

    return {
      id: `RET-${1000 + i}`,
      trackingNumber: tracking,
      platform: platform,
      orderId: `${platform === Platform.TAOBAO ? 'TB' : platform === Platform.JD ? 'JD' : 'ORD'}-${Date.now() - Math.floor(Math.random() * 10000000) - i * 1000}`,
      customerName: names[Math.floor(Math.random() * names.length)],
      productName: `${products[Math.floor(Math.random() * products.length)]} (${Math.floor(Math.random() * 5 + 1)}件)`,
      productImage: `https://picsum.photos/100/100?random=${i}`,
      returnReason: reasons[Math.floor(Math.random() * reasons.length)],
      returnAmount: price,
      requestDate: new Date(Date.now() - Math.floor(Math.random() * 15 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
      status: status,
      anomalyType: isAbnormal ? AnomalyType.LOGISTICS_STALLED : AnomalyType.NONE,
      lastLogisticsUpdate: `${new Date().toLocaleString('zh-CN', {hour12: false})} ${lastLogistics}`
    };
  });
};

// Generate 80 orders
export const MOCK_ORDERS: ReturnOrder[] = generateMockOrders(80);

export const MOCK_SHOPS: Shop[] = [
  {
    id: 'SHOP-001',
    platform: Platform.TAOBAO,
    name: '张老板的服装旗舰店',
    phone: '138****8888',
    bindTime: '2023-05-12'
  },
  {
    id: 'SHOP-002',
    platform: Platform.PINDUODUO,
    name: '拼多多特惠店',
    phone: '139****1234',
    bindTime: '2023-06-20'
  },
  {
    id: 'SHOP-003',
    platform: Platform.DOUYIN,
    name: '抖店-潮流前线',
    phone: '136****5678',
    bindTime: '2023-08-15'
  }
];