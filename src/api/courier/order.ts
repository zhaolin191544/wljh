/**
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author liangyaoye
 */
import { defHttp } from '/@/utils/http/axios';
import { useGlobSetting } from '/@/hooks/setting';
import { BasicModel, BasicResponse, Page } from '../model/baseModel';

const { adminPath } = useGlobSetting();

export interface CourierOrder extends BasicModel<CourierOrder> {
  id: string;
  isNewRecord: boolean;
  userCode?: string;
  logisticsNumber?: string;
  amount?: number;
  estimateAmount?: number;
  discountAmount?: number;
  actualAmount?: number;
  courierAmount?: number;
  courierDiscountAmount?: number;
  courierActualAmount?: number;
  insuranceAmount?: number;
  mailType?: number;
  sendType?: number;
  paymentStatus?: number;
  courierId?: string;
  transactionId?: string;
  refundId?: string;
  logisticsStatus?: number;
  courierCode?: string;
  paymentType?: number;
  orderTime?: string;
  createYear?: number;
  createMonth?: number;
  createDay?: number;
  expectArrivalTime?: string;
  cancelReasonType?: number;
  stuffCategory?: string;
  stuffWeight?: number;
  stuffVolume?: string;
  courierProductType?: string;
  senderName?: string;
  senderPhone?: string;
  senderProvince?: string;
  senderCity?: string;
  senderDistrict?: string;
  senderAddress?: string;
  receiverName?: string;
  receiverPhone?: string;
  receiverProvince?: string;
  receiverCity?: string;
  receiverDistrict?: string;
  receiverAddress?: string;
  lastNodeContent?: string;
  courierName?: string;
}
export interface CourierGiftOrder extends BasicModel<CourierGiftOrder> {
  id: string;
  isNewRecord: boolean;
  userCode?: string;
  createDate?: string;
  logisticsNumber?: string;
  amount?: number;
  num?: number;
  totalAmount:number;
  logisticsStatus?: string;
  status?: string;
  receiverName?: string;
  receiverPhone?: string;
  receiverProvince?: string;
  receiverCity?: string;
  receiverDistrict?: string;
  receiverAddress?: string;
  courierName?: string;
  goodsName?: string;
  goodsId?: string;
  type?: string;
}
// export const courierFeeList = (params?: CourierOrder | any) =>
//   defHttp.get<CourierOrder>({ url: adminPath + '/courier/courierFee/list', params });

export const courierOrderListData = (params?: CourierOrder | any) =>
  defHttp.get<BasicResponse<Page<CourierOrder>>>({
    url: adminPath + '/courier/order/listData',
    params,
  });

// export const courierFeeForm = (params?: CourierOrder | any) =>
//   defHttp.get<CourierOrder>({ url: adminPath + '/courier/courierFee/get', params });

// export const courierFeeSave = (params?: any, data?: CourierOrder | any) =>
//   defHttp.postJson<CourierOrder>({ url: adminPath + '/courier/courierFee/save', params, data });

// export const courierFeeDelete = (params?: CourierOrder | any) =>
//   defHttp.get<CourierOrder>({ url: adminPath + '/courier/courierFee/delete', params });

// export const courierFeeBatchDelete = (params?: CourierOrder | any) =>
//   defHttp.get<CourierOrder>({ url: adminPath + '/courier/CourierOrder/deleteByIds', params });
  
/**
 * 分页查询兑换订单
 */
export const getExchangeOrder = (params?: CourierGiftOrder | any) =>
  defHttp.get<BasicResponse<Page<CourierGiftOrder>>>({
    url: adminPath + '/courier/exchangeOrder/getExchangeOrder',
    params,
});

/**
 * 发送订单
 */
export const saveOrderId = (params?: CourierGiftOrder | any) =>
  defHttp.get<BasicResponse<Page<CourierGiftOrder>>>({
    url: adminPath + '/courier/exchangeOrder/deliver',
    params,
});

 /**
 * 查询仓库列表
 */
 export const depositoryList = (params?: any) =>
 defHttp.post({ url: adminPath + '/courier/depository/list', params });

  /**
 * 查询快递公司
 */
  export const listOrderPage = (params?: any) =>
  defHttp.get({ url: adminPath + '/courier/courier/listOrderPage', params });

   /**
 * 查询兑换订单状态
 */
   export const getOrderStatusDict = (params?: any) =>
   defHttp.get({ url: adminPath + '/courier//exchangeOrder/getOrderStatusDict', params });