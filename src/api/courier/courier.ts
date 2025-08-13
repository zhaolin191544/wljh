/**
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author liangyaoye
 */
import { defHttp } from '/@/utils/http/axios';
import { useGlobSetting } from '/@/hooks/setting';
import { BasicModel, BasicResponse, Page } from '../model/baseModel';

const { adminPath } = useGlobSetting();

export interface Courier extends BasicModel<Courier> {
  courierCode?: string; // 快递公司编码，YZ(邮政)、JDL(京东)、SF(顺丰)等
  courierName?: string; // 平台名称
  companyName?: string; // 企业名称
  legalPerson?: string; // 法人姓名
  legalPhone?: string; // 法人电话
  contactPerson?: string; // 联系人姓名
  contactPhone?: string; // 联系人电话
}

export const courierList = (params?: Courier | any) =>
  defHttp.get<Courier>({ url: adminPath + '/courier/courier/list', params });

export const courierListData = (params?: Courier | any) =>
  defHttp.get<BasicResponse<Page<Courier>>>({
    url: adminPath + '/courier/courier/listData',
    params,
  });

export const courierForm = (params?: Courier | any) =>
  defHttp.get<Courier>({ url: adminPath + '/courier/courier/get', params });

export const courierSave = (params?: any, data?: Courier | any) =>
  defHttp.postJson<Courier>({ url: adminPath + '/courier/courier/save', params, data });

export const courierDelete = (params?: Courier | any) =>
  defHttp.get<Courier>({ url: adminPath + '/courier/courier/delete', params });

export const courierBatchDelete = (params?: Courier | any) =>
  defHttp.get<Courier>({ url: adminPath + '/courier/courier/deleteByIds', params });

export const getFileInline = (fileId?: Courier | any) =>
  defHttp.get<Courier>({ url: adminPath + `/courier/file/inline/${fileId}`,responseType:'blob'});
