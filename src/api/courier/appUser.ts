import { defHttp } from '/@/utils/http/axios';
import { useGlobSetting } from '/@/hooks/setting';
import { BasicModel } from '../model/baseModel';

const { adminPath } = useGlobSetting();

export interface appUser extends BasicModel<appUser> {
  realName?:string; // 真是姓名
  pageNo?: number;
  pageSize?: number;
}

// 获取月结用户接口数据
export const customFindListDataApi = (params?: appUser | any) =>
  defHttp.post<appUser | any>({
    url: adminPath + '/courier/appUser/customFindListData',
    params,
  });
  
// 获取月结用户接口数据
export const getCustomListDataApi = (params?: appUser | any) =>
  defHttp.post<appUser | any>({
    url: adminPath + '/courier/appUser/listData',
    params,
  });
  

