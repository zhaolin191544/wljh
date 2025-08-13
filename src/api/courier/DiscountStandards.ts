/**
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author liangyaoye
 */
import { defHttp } from '/@/utils/http/axios';
import { useGlobSetting } from '/@/hooks/setting';
import { BasicModel, Page } from '../model/baseModel';

const { adminPath } = useGlobSetting();

export interface Business extends BasicModel<Business> {
  courierId?: string; // courier表主键
  courierCode?: string; // 快递公司编码，YZ(邮政)、JDL(京东)、SF(顺丰)等
  courierName?: string; // 平台名称
  sendType?: number; // 寄件类型 （0:普通寄件、1:批量寄件、2:网购退货、3:同城急送、4:国际）
  initialWeightPrice?: number; // 首重价格
  additionalWeightPrice?: number; // 续重价格
  regionType?: number; // 区域类型，0表示省内，1表示省外，2表示偏远地区，3表示国外
  applicableRegion?: string; // 适用区域，具体说明此标准适用的区域名称
}

// 查询企业价格
export const companyDiscountListData = (params?: Business | any) =>
  defHttp.post<Page<Business>>({
    url: adminPath + '/courier/companyDiscount/listData',
    params,
  });


  // 保存企业价格
export const SaveCompanyDiscountListData = (params?: Business | any) =>
  defHttp.post<Page<Business>>({
    url: adminPath + '/courier/companyDiscount/save',
    params,
  });


  // 查询详情
export const getCompanyDiscountDetail = (params?: Business | any) =>
  defHttp.get<Page<Business>>({
    url: adminPath + '/courier/companyDiscount/get',
    params,
  });

  // 批量删除
export const deleteByIds = (params?: Business | any) =>
  defHttp.post<Page<Business>>({
    url: adminPath + '/courier/companyDiscount/deleteByIds',
    params,
  });