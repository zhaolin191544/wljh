/**
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author liangyaoye
 */
import { defHttp } from '/@/utils/http/axios';
import { useGlobSetting } from '/@/hooks/setting';
import { BasicModel, Page } from '../model/baseModel';

const { adminPath } = useGlobSetting();

export interface CouponPackage extends BasicModel<CouponPackage> {
  category1Id?: string; // 优惠券类型1id
  couponValue1?: number; // 优惠券金额1
  category2Id?: string; // 优惠券类型2id
  couponValue2?: number; // 优惠券金额2
  originalPrice?: number; // 券包原价
  discountedPrice?: number; // 券包优惠价
}

export const couponPackageList = (params?: CouponPackage | any) =>
  defHttp.get<CouponPackage>({ url: adminPath + '/courier/couponPackage/list', params });

export const couponPackageListData = (params?: CouponPackage | any) =>
  defHttp.get<Page<CouponPackage>>({ url: adminPath + '/courier/couponPackage/listData', params });

export const couponPackageForm = (params?: CouponPackage | any) =>
  defHttp.get<CouponPackage>({ url: adminPath + '/courier/couponPackage/get', params });

export const couponPackageSave = (params?: any, data?: CouponPackage | any) =>
  defHttp.postJson<CouponPackage>({ url: adminPath + '/courier/couponPackage/save', params, data });

export const couponPackageDisable = (params?: CouponPackage | any) =>
  defHttp.get<CouponPackage>({ url: adminPath + '/courier/couponPackage/disable', params });

// export const couponPackageEnable = (params?: CouponPackage | any) =>
//   defHttp.get<CouponPackage>({ url: adminPath + '/courier/couponPackage/enable', params });

export const couponPackageDelete = (params?: CouponPackage | any) =>
  defHttp.post<CouponPackage>({ url: adminPath + '/courier/couponPackage/delete', params });

export const couponPackageBatchDelete = (params?: CouponPackage | any) =>
  defHttp.post<CouponPackage>({ url: adminPath + '/courier/couponPackage/deleteByIds', params });

export const updateStatusByIds = (params?: CouponPackage | any) =>
  defHttp.post<CouponPackage>({
    url: adminPath + '/courier/couponPackage/updateStatusByIds',
    params,
  });

export const saveBannerImages = (params) =>
  defHttp.postJson({
    url: adminPath + '/courier/banner/saveAll',
    params,
  });

export const getBannerList = () => defHttp.get({ url: adminPath + '/courier/banner/list' });
