<!--
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author liangyaoye
-->
<template>
  <div>
    <BasicTable @register="registerTable">
      <template #tableTitle>
        <Icon :icon="getTitle.icon" class="m-1 pr-1" />
        <span> {{ getTitle.value }} </span>
      </template>
      <template #toolbar>
        <a-button
          v-if="selectedIds.length"
          @click="handleBatchUpdate('0')"
          v-auth="'courier:coupon:edit'"
          >{{ t('上架') }}</a-button
        >
        <a-button
          v-if="selectedIds.length"
          @click="handleBatchUpdate('2')"
          v-auth="'courier:coupon:edit'"
          >{{ t('下架') }}</a-button
        >
        <a-button
          v-if="selectedIds.length"
          type="danger"
          @click="handleBatchDelete"
          v-auth="'courier:coupon:edit'"
        >
          <Icon icon="ant-design:delete-outlined" /> {{ t('批量删除') }}
        </a-button>
        <a-button type="primary" @click="handleForm({})" v-auth="'courier:discountPackage:edit'">
          <Icon icon="fluent:add-12-filled" /> {{ t('新增') }}
        </a-button>
      </template>
      <template #firstColumn="{ record }">
        <a @click="handleForm({ id: record.id })">
          {{ record.packageName }}
        </a>
      </template>
    </BasicTable>
    <InputForm @register="registerModal" @success="handleSuccess" />
  </div>
</template>
<script lang="ts" setup name="ViewsCourierDiscountPackageList">
  import { ref, unref } from 'vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicTable, BasicColumn, useTable } from '/@/components/Table';
  import {
    couponCategoryListData,
    discountPackageBatchDelete,
    discountPackageDelete,
    discountPackageListData,
    discountPackageUpdateStatusByIds,
  } from '/@/api/courier/coupon';
  import { useModal } from '/@/components/Modal';
  import { FormProps } from '/@/components/Form';
  import InputForm from './form.vue';
  import { courierListData } from '/@/api/courier/courier';

  const { t } = useI18n('courier.discountPackage');
  const { showMessage, createConfirm } = useMessage();
  const { meta } = unref(router.currentRoute);

  const getTitle = {
    icon: meta.icon || 'ant-design:book-outlined',
    value: meta.title || t('寄件套餐管理'),
  };

  const selectedIds = ref<string[]>([]);

  const searchForm: FormProps = {
    baseColProps: { lg: 6, md: 8 },
    labelWidth: 90,
    schemas: [
      {
        label: t('创建时间'),
        field: 'dateRange',
        component: 'RangePicker',
      },
      {
        label: t('套餐名称'),
        field: 'packageName',
        component: 'Input',
      },
      {
        label: t('优惠券类型'),
        field: 'category1Id',
        component: 'Select',
        componentProps: {
          api: couponCategoryListData,
          allowClear: true,
          resultField: 'data.list',
          fieldNames: { value: 'id', label: 'categoryName' },
          labelInValue: true,
          immediate: true,
        },
      },
      // {
      //   label: t('券值1'),
      //   field: 'couponValue1',
      //   component: 'Input',
      // },
      // {
      //   label: t('满足金额1'),
      //   field: 'satisfyAmount1',
      //   component: 'Input',
      // },
      // {
      //   label: t('优惠券数量1'),
      //   field: 'number1',
      //   component: 'Input',
      // },
      // {
      //   label: t('优惠券类别2id'),
      //   field: 'category2Id',
      //   component: 'Input',
      // },
      // {
      //   label: t('券值2'),
      //   field: 'couponValue2',
      //   component: 'Input',
      // },
      // {
      //   label: t('满足金额2'),
      //   field: 'satisfyAmount2',
      //   component: 'Input',
      // },
      // {
      //   label: t('优惠券数量2'),
      //   field: 'number2',
      //   component: 'Input',
      // },

      // {
      //   label: t('原价'),
      //   field: 'originalPrice',
      //   component: 'Input',
      // },
      // {
      //   label: t('折扣价'),
      //   field: 'discountedPrice',
      //   component: 'Input',
      // },
      {
        label: t('适用寄件方式'),
        field: 'sendType',
        component: 'Select',
        componentProps: {
          dictType: 'send_type_coupon',
          // mode: 'multiple',
        },
      },
      {
        label: t('适用快递'),
        field: 'courierId',
        component: 'Select',
        componentProps: {
          api: courierListData,
          resultField: 'data.list',
          fieldNames: { value: 'id', label: 'courierName' },
          // mode: 'multiple',
          allowClear: true,
          afterFetch(res) {
            res.unshift({ courierName: '全部', id: '-1' });
            return res;
          },
        },
      },
      {
        label: t('状态'),
        field: 'status',
        component: 'Select',
        componentProps: {
          dictType: 'sys_search_status',
          allowClear: true,
          onChange: handleSuccess,
        },
      },
    ],
  };

  const tableColumns: BasicColumn[] = [
    {
      title: t('创建时间'),
      dataIndex: 'createDate',
      key: 'a.create_date',
      // sorter: true,
      width: 130,
      align: 'center',
    },
    {
      title: t('套餐名称'),
      dataIndex: 'packageName',
      key: 'a.package_name',
      // sorter: true,
      width: 230,
      align: 'center',
      slot: 'firstColumn',
    },
    {
      title: t('优惠券类型1'),
      dataIndex: 'category1Name',
      key: 'a.category_1_name',
      // sorter: true,
      width: 130,
      align: 'center',
    },
    {
      title: t('券值1'),
      dataIndex: 'couponValue1',
      key: 'a.coupon_value_1',
      // sorter: true,
      width: 130,
      align: 'right',
    },
    {
      title: t('满足金额1'),
      dataIndex: 'satisfyAmount1',
      key: 'a.satisfy_amount_1',
      // sorter: true,
      width: 130,
      align: 'right',
    },
    {
      title: t('张数1'),
      dataIndex: 'number1',
      key: 'a.number_1',
      // sorter: true,
      width: 130,
      align: 'center',
    },
    {
      title: t('优惠券类型2'),
      dataIndex: 'category2Name',
      key: 'a.category_2_name',
      // sorter: true,
      width: 130,
      align: 'center',
    },
    {
      title: t('券值2'),
      dataIndex: 'couponValue2',
      key: 'a.coupon_value_2',
      // sorter: true,
      width: 130,
      align: 'right',
    },
    {
      title: t('满足金额2'),
      dataIndex: 'satisfyAmount2',
      key: 'a.satisfy_amount_2',
      // sorter: true,
      width: 130,
      align: 'right',
    },
    {
      title: t('张数2'),
      dataIndex: 'number2',
      key: 'a.number_2',
      // sorter: true,
      width: 130,
      align: 'center',
    },
    {
      title: t('套餐原价'),
      dataIndex: 'originalPrice',
      key: 'a.original_price',
      // sorter: true,
      width: 130,
      align: 'right',
    },
    {
      title: t('套餐特价'),
      dataIndex: 'discountedPrice',
      key: 'a.discounted_price',
      // sorter: true,
      width: 130,
      align: 'right',
    },
    {
      title: t('套餐适用寄件方式'),
      dataIndex: 'sendType',
      key: 'a.send_type',
      dictType: 'send_type_coupon',
      // sorter: true,
      width: 130,
      align: 'center',
    },
    {
      title: t('套餐适用快递'),
      dataIndex: 'courierName',
      key: 'a.courier_name',
      // sorter: true,
      width: 130,
      align: 'left',
    },
    {
      title: t('状态'),
      dataIndex: 'status',
      key: 'a.status',
      // sorter: true,
      width: 130,
      align: 'center',
      dictType: 'sys_search_status',
    },
    // {
    //   title: t('更新时间'),
    //   dataIndex: 'updateDate',
    //   key: 'a.update_date',
    //   // sorter: true,
    //   width: 130,
    //   align: 'center',
    // },
  ];

  const actionColumn: BasicColumn = {
    width: 160,
    actions: (record: Recordable) => [
      {
        icon: 'clarity:note-edit-line',
        title: t('编辑寄件套餐'),
        onClick: handleForm.bind(this, { id: record.id }),
        auth: 'courier:discountPackage:edit',
      },
      {
        icon: 'ant-design:delete-outlined',
        color: 'error',
        title: t('删除寄件套餐'),
        popConfirm: {
          title: t('是否确认删除寄件套餐'),
          confirm: handleDelete.bind(this, record),
        },
        auth: 'courier:discountPackage:edit',
      },
    ],
  };

  const [registerModal, { openModal }] = useModal();
  const [registerTable, { reload }] = useTable({
    api: discountPackageListData,
    beforeFetch: (params) => {
      params.createDate_gte = params.dateRange[0] || '';
      params.createDate_lte = params.dateRange[1] || '';
      return params;
    },
    fetchSetting: {
      // // 请求接口当前页数
      // pageField: 'string',
      // // 每页显示多少条
      // sizeField: 'string',
      // 请求结果列表字段  支持 a.b.c
      listField: 'data.list',
      // 请求结果总数字段  支持 a.b.c
      totalField: 'data.count',
    },
    columns: tableColumns,
    actionColumn: actionColumn,
    formConfig: searchForm,
    showTableSetting: true,
    useSearchForm: true,
    canResize: true,
    rowSelection: {
      onChange: (selectedRowKeys, selectedRows) => {
        console.log(selectedRowKeys);
        selectedIds.value = selectedRowKeys as string[];
        console.log(selectedRows);
      },
    },
  });

  function handleForm(record: Recordable) {
    openModal(true, record);
  }

  async function handleDelete(record: Recordable) {
    const params = { id: record.id };
    const res = await discountPackageDelete(params);
    showMessage(res.msg);
    handleSuccess();
  }
  async function handleBatchDelete() {
    await new Promise<void>((resolve) => {
      createConfirm({
        iconType: 'warning',
        title: '提示',
        content: '确认删除？',
        onOk: () => resolve(),
      });
    });
    const res = await discountPackageBatchDelete({ ids: selectedIds.value.join() });
    showMessage(res.msg);
    handleSuccess();
  }
  async function handleBatchUpdate(status) {
    await new Promise<void>((resolve) => {
      createConfirm({
        iconType: 'warning',
        title: '提示',
        content: `确认${status == '0' ? '上架' : '下架'}？`,
        onOk: () => resolve(),
      });
    });
    const res = await discountPackageUpdateStatusByIds({ ids: selectedIds.value.join(), status });
    showMessage(res.msg);
    handleSuccess();
  }

  function handleSuccess() {
    reload();
  }
</script>
