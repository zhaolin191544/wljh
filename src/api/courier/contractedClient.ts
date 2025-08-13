/**
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author liangyaoye
 */
import { defHttp } from '/@/utils/http/axios';
import { useGlobSetting } from '/@/hooks/setting';
import { BasicModel, Page } from '../model/baseModel';

const { adminPath } = useGlobSetting();

export interface contractedClient extends BasicModel<contractedClient> {
  courierId?: string; // courier表主键
  courierCode?: string; // 快递公司编码，YZ(邮政)、JDL(京东)、SF(顺丰)等
  courierName?: string; // 平台名称
  sendType?: number; // 寄件类型 （0:普通寄件、1:批量寄件、2:网购退货、3:同城急送、4:国际）
  initialWeightPrice?: number; // 首重价格
  additionalWeightPrice?: number; // 续重价格
  regionType?: number; // 区域类型，0表示省内，1表示省外，2表示偏远地区，3表示国外
  applicableRegion?: string; // 适用区域，具体说明此标准适用的区域名称
  status?:string;  //状态
  realName?:string;
}

export const getContractCustomerFeeList = (params?: contractedClient | any) =>
  defHttp.get<contractedClient>({ url: adminPath + '/courier/contractCustomerFee/listData', params });


export const SavaContractCustomerFee = (params?:contractedClient) =>
  defHttp.postJson<contractedClient>({ url: adminPath + '/courier/contractCustomerFee/save', params});

export const getUserList = (params?:contractedClient) =>
  defHttp.get<contractedClient>({ url: adminPath + '/courier/appUser/listBusinessUser', params});


export const deleteContractCustomerFee = (params?:contractedClient) =>
  defHttp.post<contractedClient>({ url: adminPath + '/courier/contractCustomerFee/delete', params});

export const getContractCustomerFeeDetail = (params?:contractedClient) =>
  defHttp.get<contractedClient>({ url: adminPath + '/courier/contractCustomerFee/get', params});


export const bctchDeteleContractCustomerFee = (params?:contractedClient) =>
  defHttp.post<contractedClient>({ url: adminPath + '/courier/contractCustomerFee/deleteByIds', params});


/**
 * 推广员列表
 */

export const getUserListData = (params?:contractedClient) =>
  defHttp.get<contractedClient>({ url: adminPath + '/courier/appUser/listData', params});

export const deleteAppUser = (params?:contractedClient) =>
  defHttp.post<contractedClient>({ url: adminPath + '/courier/appUser/delete', params});

export const findAddPromoterList = (params?:contractedClient) =>
  defHttp.post<contractedClient>({ url: adminPath + '/courier/appUser/findAddPromoterList', params});

export const batchDeteleAppUser = (params?:contractedClient) =>
  defHttp.post<contractedClient>({ url: adminPath + '/courier/appUser/deleteByIds', params});


export const addPromoter = (params?:contractedClient) =>
  defHttp.post<contractedClient>({ url: adminPath + '/courier/appUser/addPromoter', params});



