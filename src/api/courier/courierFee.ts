/**
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author liangyaoye
 */
import { defHttp } from '/@/utils/http/axios';
import { useGlobSetting } from '/@/hooks/setting';
import { BasicModel, Page } from '../model/baseModel';

const { adminPath } = useGlobSetting();

export interface CourierFee extends BasicModel<CourierFee> {
  courierId?: string; // courier表主键
  courierCode?: string; // 快递公司编码，YZ(邮政)、JDL(京东)、SF(顺丰)等
  courierName?: string; // 平台名称
  sendType?: number; // 寄件类型 （0:普通寄件、1:批量寄件、2:网购退货、3:同城急送、4:国际）
  initialWeightPrice?: number; // 首重价格
  additionalWeightPrice?: number; // 续重价格
  regionType?: number; // 区域类型，0表示省内，1表示省外，2表示偏远地区，3表示国外
  applicableRegion?: string; // 适用区域，具体说明此标准适用的区域名称
}

export const courierFeeList = (params?: CourierFee | any) =>
  defHttp.get<CourierFee>({ url: adminPath + '/courier/courierFee/list', params });

export const courierFeeListData = (params?: CourierFee | any) =>
  defHttp.get<Page<CourierFee>>({ url: adminPath + '/courier/courierFee/listData', params });

export const courierFeeForm = (params?: CourierFee | any) =>
  defHttp.get<CourierFee>({ url: adminPath + '/courier/courierFee/get', params });

export const courierFeeSave = (params?: any, data?: CourierFee | any) =>
  defHttp.postJson<CourierFee>({ url: adminPath + '/courier/courierFee/save', params, data });

export const courierFeeDelete = (params?: CourierFee | any) =>
  defHttp.get<CourierFee>({ url: adminPath + '/courier/courierFee/delete', params });

export const courierFeeBatchDelete = (params?: CourierFee | any) =>
  defHttp.get<CourierFee>({ url: adminPath + '/courier/courierFee/deleteByIds', params });

// 根据快递公司、区域类型、寄件类型、适用区域四个条件查询完全匹配的收费标准
export const getTheSameCourierFee = (params?: CourierFee | any) =>
  defHttp.get<CourierFee>({ url: adminPath + '/courier/courierFee/getTheSameCourierFee', params });
