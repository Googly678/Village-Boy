import React from 'react';

export enum Platform {
  TAOBAO = '淘宝',
  PINDUODUO = '拼多多',
  JD = '京东',
  DOUYIN = '抖音'
}

export enum ReturnStatus {
  // Normal Logistics Flow
  REQUESTED = '申请退货',
  // COLLECTED = '快递揽收', // Removed
  IN_TRANSIT = '运输中',
  WAITING_FOR_PICKUP = '待取货',
  RECEIVED = '已收货',
  
  // Anomaly / Resolution Flow
  UNPROCESSED = '未处理',      // Previously ABNORMAL
  APPEALING = '申诉中',
  APPEAL_RETURNED = '申诉退回',
  APPEAL_APPROVED = '申诉通过',
  // REJECTED = '已拒退', // Removed
  
  // End State
  REFUNDED = '已退款'
}

export enum AnomalyType {
  NONE = '无',
  LOGISTICS_STALLED = '物流停滞(3天+)',
  WEIGHT_MISMATCH = '重量不符',
  WRONG_ADDRESS = '退货地址错误',
  UNMATCHED = '未匹配订单'
}

export interface ReturnOrder {
  id: string;
  trackingNumber: string;
  platform: Platform;
  orderId: string; // Original Sales Order ID
  customerName: string;
  productName: string;
  productImage: string;
  returnReason: string;
  returnAmount: number; // Added return amount
  requestDate: string;
  status: ReturnStatus;
  anomalyType: AnomalyType;
  lastLogisticsUpdate: string;
  evidenceImage?: string; // Captured photo with watermark
}

export interface Shop {
  id: string;
  platform: Platform;
  name?: string;
  phone: string;
  bindTime: string;
}

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  color: 'blue' | 'green' | 'red' | 'yellow';
}