import { defHttp } from '/@/utils/http/axios';
import { useGlobSetting } from '/@/hooks/setting';
import { UploadApiResult } from './upload';
import { UploadFileParams } from '/#/axios';
import { AxiosProgressEvent } from 'axios';
import {
  BasicModel,
  Page,
} from '../model/baseModel';

const { adminPath,urlPrefix } = useGlobSetting();

export interface PresentCategory extends BasicModel<PresentCategory> {
  categoryId?: string; //礼品类别id"
  status?: string;  // 礼品上下架状态
  name?: string;  // 礼品名称
  picId?: string; // 图片id
  requiredPoints?: string; // 积分
  depositoryId?: string;  // 仓库id
  unit?: string; // 单位
  mailFeeType?: string; //邮寄类型
  productDepositoryList?: any | undefined; //仓库列表
}

export interface PresentDepository extends BasicModel<PresentDepository> {
  province?: string; //省份
  city?: string;  // 地市
  name?: string;  // 仓库名称
  address?: string; // 详细地址
  senderName?: string; // 管理员
  senderPhone?: string;  // 管理员电话
}
/**
 * 获取礼品列表
 */
export const presentlistData = (params?: PresentCategory | any) =>
 defHttp.post<Page<PresentCategory>>({ url: adminPath + '/courier/product/listData', params });


 /**
 * 保存礼品,
 */
export const savePresent= (params?: any) =>
defHttp.postJson<PresentCategory>({ url: adminPath + '/courier/product/save', params });


 /**
 * 查询礼品分类
 */
 export const gitCategory = (params?: any) =>
 defHttp.get<PresentCategory>({ url: adminPath + '/courier/productCategory/list', params });

  /**
 * 上下架礼品
 */
  export const updateProductStatusPresent = (params?: any) =>
  defHttp.post({ url: adminPath + '/courier/product/updateProductStatusByIds', params });

  /**
 * 删除礼品
 */
  export const deleteByIdsProductStatusPresent = (params?: any) =>
  defHttp.post({ url: adminPath + '/courier/product/deleteByIds', params });

  /**
 * 分页查询仓库列表
 */
export const depositoryListData = (params?: PresentDepository | any) =>
defHttp.post<Page<PresentDepository>>({ url: adminPath + '/courier/depository/listData', params });

  /**
 * 保存仓库信息
 */
  export const depositorySave = (params?: PresentDepository | any) =>
  defHttp.postJson<PresentDepository>({ url: adminPath + '/courier/depository/save', params });

   /**
 * 查询仓库列表
 */
   export const depositoryList = (params?: any) =>
   defHttp.post({ url: adminPath + '/courier/depository/list', params });

   /**
 * 删除仓库
 */
   export const deleteByIds = (params?: any) =>
   defHttp.post({ url: adminPath + '/courier/depository/deleteByIds', params });