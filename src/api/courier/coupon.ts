/**
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author liangyaoye
 */
import { defHttp } from '/@/utils/http/axios';
import { useGlobSetting } from '/@/hooks/setting';
import { BasicModel, Page } from '../model/baseModel';

const { adminPath } = useGlobSetting();

export interface CouponCategory extends BasicModel<CouponCategory> {
  categoryName?: string; // 类别名称
}

export const couponCategoryList = (params?: CouponCategory | any) =>
  defHttp.get<CouponCategory>({ url: adminPath + '/courier/couponCategory/list', params });

export const couponCategoryListData = (params?: CouponCategory | any) =>
  defHttp.post<Page<CouponCategory>>({
    url: adminPath + '/courier/couponCategory/listData',
    params,
  });

export const couponCategoryForm = (params?: CouponCategory | any) =>
  defHttp.get<CouponCategory>({ url: adminPath + '/courier/couponCategory/get', params });

export const couponCategorySave = (params?: any, data?: CouponCategory | any) =>
  defHttp.postJson<CouponCategory>({
    url: adminPath + '/courier/couponCategory/save',
    params,
    data,
  });

export const couponCategoryDelete = (params?: CouponCategory | any) =>
  defHttp.post<CouponCategory>({ url: adminPath + '/courier/couponCategory/delete', params });

export const couponCategoryBatchDelete = (params?: CouponCategory | any) =>
  defHttp.post<CouponCategory>({ url: adminPath + '/courier/couponCategory/deleteByIds', params });

/**
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author liangyaoye
 */
// import { defHttp } from '/@/utils/http/axios';
// import { useGlobSetting } from '/@/hooks/setting';
// import { BasicModel, Page } from '../model/baseModel';

// const { adminPath } = useGlobSetting();

export interface Coupon extends BasicModel<Coupon> {
  categoryId?: string; // 类别id
  smallCategoryName?: string; // 小类名称
  couponValue?: number; // 券值
  satisfyAmount?: number; // 满足金额
  requiredPoints?: number; // 兑换积分
  sendType?: number | string; // 适用寄件方式（-1：全部、0:普通寄件、1:批量寄件、2:网购退货、3:同城急送、4:国际）
  courierId?: string; // 适用快递公司id，多个用、隔开，为空则全部适用
}

export const couponList = (params?: Coupon | any) =>
  defHttp.get<Coupon>({ url: adminPath + '/courier/coupon/list', params });

export const couponListData = (params?: Coupon | any) =>
  defHttp.get<Page<Coupon>>({ url: adminPath + '/courier/coupon/listData', params });

export const couponForm = (params?: Coupon | any) =>
  defHttp.get<Coupon>({ url: adminPath + '/courier/coupon/get', params });

export const couponSave = (params?: any) =>
  defHttp.postJson<Coupon>({ url: adminPath + '/courier/coupon/save', params });

export const couponDelete = (params?: Coupon | any) =>
  defHttp.post<Coupon>({ url: adminPath + '/courier/coupon/delete', params });

export const couponBatchDelete = (params?: Coupon | any) =>
  defHttp.post<Coupon>({ url: adminPath + '/courier/coupon/deleteByIds', params });

export const updateStatusByIds = (params?: Coupon | any) =>
  defHttp.post<Coupon>({ url: adminPath + '/courier/coupon/updateStatusByIds', params });

export interface DiscountPackage extends BasicModel<DiscountPackage> {
  packageName?: string; // 套餐名称
  category1Id?: string; // 优惠券类别1id
  couponValue1?: number; // 券值1
  satisfyAmount1?: number; // 满足金额1
  number1?: number; // 优惠券数量1
  category2Id?: string; // 优惠券类别2id
  couponValue2?: number; // 券值2
  satisfyAmount2?: number; // 满足金额2
  number2?: number; // 优惠券数量2
  sendType?: number; // 适用寄件方式（-1：全部、0:普通寄件、1:批量寄件、2:网购退货、3:同城急送、4:国际）
  originalPrice?: number; // 原价
  courierId?: string; // 适用快递公司id，多个用、隔开，为空则全部适用
  discountedPrice?: number; // 折扣价
}

export const discountPackageList = (params?: DiscountPackage | any) =>
  defHttp.get<DiscountPackage>({ url: adminPath + '/courier/discountPackage/list', params });

export const discountPackageListData = (params?: DiscountPackage | any) =>
  defHttp.post<Page<DiscountPackage>>({
    url: adminPath + '/courier/discountPackage/listData',
    params,
  });

export const discountPackageForm = (params?: DiscountPackage | any) =>
  defHttp.get<DiscountPackage>({ url: adminPath + '/courier/discountPackage/get', params });

export const discountPackageSave = (params?: any, data?: DiscountPackage | any) =>
  defHttp.postJson<DiscountPackage>({
    url: adminPath + '/courier/discountPackage/save',
    params,
    data,
  });

export const discountPackageDelete = (params?: DiscountPackage | any) =>
  defHttp.post<DiscountPackage>({ url: adminPath + '/courier/discountPackage/delete', params });

export const discountPackageBatchDelete = (params?: DiscountPackage | any) =>
  defHttp.post<DiscountPackage>({
    url: adminPath + '/courier/discountPackage/deleteByIds',
    params,
  });

export const discountPackageUpdateStatusByIds = (params?: DiscountPackage | any) =>
  defHttp.post<DiscountPackage>({
    url: adminPath + '/courier/discountPackage/updateStatusByIds',
    params,
  });
