import { defHttp } from '/@/utils/http/axios';
import { useGlobSetting } from '/@/hooks/setting';
import { BasicModel } from '../model/baseModel';

const { adminPath } = useGlobSetting();

export interface MonthlySettlement extends BasicModel<MonthlySettlement> {
  joinTimeEnd?: string; // 加入结束时间
  joinTimeStart?: string; // 加入开始时间
  customerName?: string; // 用户姓名
  pageNo?: number;
  pageSize?: number;
}

// 分页查询月结用户数据
export const findListCustomPageApi = (params?: MonthlySettlement | any) =>
  defHttp.post<MonthlySettlement | any>({
    url: adminPath + '/courier/monthlySettlementUser/findListCustomPage',
    params,
  });

// 保存月结用户接口数据
export const saveMonthlySettlementUser = (params?: MonthlySettlement | any) =>
  defHttp.postJson<MonthlySettlement | any>({
    url: adminPath + '/courier/monthlySettlementUser/saveMonthlySettlementUser',
    params,
  });

// 查询月结用户接口数据
export const getMonthlySettlementUser = (params?: MonthlySettlement | any) =>
  defHttp.postJson<MonthlySettlement | any>({
    url: adminPath + '/courier/monthlySettlementUser/getDataById',
    params,
  });

// 删除月结用户接口数据
export const deleteMonthlySettlementUser = (params?: MonthlySettlement | any) =>
  defHttp.postJson<MonthlySettlement | any>({
    url: adminPath + '/courier/monthlySettlementUser/delete',
    params,
  });

// 批量删除月结用户接口数据
export const batchDeleteMonthlySettlementUserApi = (params?: MonthlySettlement | any) =>
  defHttp.postJson<MonthlySettlement | any>({
    url: adminPath + '/courier/monthlySettlementUser/batchDelete',
    params,
  });
