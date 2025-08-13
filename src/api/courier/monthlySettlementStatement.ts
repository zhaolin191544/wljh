import { defHttp } from '/@/utils/http/axios';
import { useGlobSetting } from '/@/hooks/setting';
import { BasicModel } from '../model/baseModel';

const { adminPath } = useGlobSetting();

export interface customFindListPage extends BasicModel<customFindListPage> {
  billGenerationTimeQueryStart?: string; // 账单生成时间(查询开始)
  billGenerationTimeQueryEnd?: string; // 账单生成时间(查询结束)
  settlementDateEnd?: string; // 账期结束时间
  settlementDateStart?: string; // 账期开始时间
  userName?: string; // 客户姓名
  settlementStatus?: string; // 结算状态
  pageNo?: number;
  pageSize?: number;
}


// 分页查询月结结算列表
export const customFindListPageApi = (params?: customFindListPage | any) =>
  defHttp.post<customFindListPage | any>({
    url: adminPath + '/courier/monthlySettlementStatement/customFindListPage',
    params,
  });
// 分页查询月结结算明细
export const findBillDetailListPageApi = (params?: customFindListPage | any) =>
  defHttp.post<customFindListPage | any>({
    url: adminPath + '/courier/monthlySettlementStatement/findBillDetailListPage',
    params,
  });
