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
        <a-button @click="handleBatchUpdate('0')" v-auth="'courier:coupon:edit'">{{
          t('上架')
        }}</a-button>
        <a-button @click="handleBatchUpdate('2')" v-auth="'courier:coupon:edit'">{{
          t('下架')
        }}</a-button>
        <a-button type="danger" @click="handleBatchDelete" v-auth="'courier:coupon:edit'">
          <Icon icon="ant-design:delete-outlined" /> {{ t('批量删除') }}
        </a-button>
        <a-button type="primary" @click="handleForm({})" v-auth="'courier:coupon:edit'">
          <Icon icon="fluent:add-12-filled" /> {{ t('新增') }}
        </a-button>
      </template>
      <!-- <template #firstColumn="{ record }">
        <a @click="handleForm({ id: record.id })">
          {{ record.categoryName }}
        </a>
      </template> -->
    </BasicTable>
    <InputForm @register="registerModal" @success="handleSuccess" />
  </div>
</template>
<script lang="ts" setup name="ViewsCourierCouponList">
  import { ref, unref } from 'vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicTable, BasicColumn, useTable } from '/@/components/Table';
  import {
    Coupon,
    couponBatchDelete,
    couponCategoryListData,
    couponDelete,
    couponListData,
    updateStatusByIds,
  } from '/@/api/courier/coupon';
  import { useModal } from '/@/components/Modal';
  import { FormProps } from '/@/components/Form';
  import InputForm from './form.vue';
  import { courierListData } from '/@/api/courier/courier';

  const { t } = useI18n('courier.coupon');
  const { showMessage, createConfirm } = useMessage();
  const { meta } = unref(router.currentRoute);

  const getTitle = {
    icon: meta.icon || 'ant-design:book-outlined',
    value: meta.title || t('优惠券管理'),
  };

  const selectedIds = ref<string[]>([]);
  const selectedList = ref<Coupon[]>([]);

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
        label: t('大类名称'),
        field: 'categoryId',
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
      {
        label: t('小类名称'),
        field: 'smallCategoryName',
        component: 'Input',
      },
      // {
      //   label: t('券值'),
      //   field: 'couponValue',
      //   component: 'Input',
      // },
      // {
      //   label: t('满足金额'),
      //   field: 'satisfyAmount',
      //   component: 'Input',
      // },
      // {
      //   label: t('兑换积分'),
      //   field: 'requiredPoints',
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
          dictType: 'coupon_status',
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
      title: t('大类名称'),
      dataIndex: 'categoryName',
      key: 'a.category_name',
      // sorter: true,
      width: 230,
      align: 'left',
      // slot: 'firstColumn',
    },
    {
      title: t('小类名称'),
      dataIndex: 'smallCategoryName',
      key: 'a.small_category_name',
      // sorter: true,
      width: 130,
      align: 'left',
    },
    {
      title: t('券值'),
      dataIndex: 'couponValueText',
      key: 'a.coupon_value',
      // sorter: true,
      width: 130,
      align: 'right',
    },
    {
      title: t('满足金额'),
      dataIndex: 'satisfyAmountText',
      key: 'a.satisfy_amount',
      // sorter: true,
      width: 130,
      align: 'right',
    },
    {
      title: t('领取方式'),
      dataIndex: 'getMethod',
      key: 'a.get_method',
      // sorter: true,
      dictType: 'coupon_get_method',
      width: 130,
      align: 'center',
    },
    {
      title: t('兑换积分'),
      dataIndex: 'requiredPoints',
      key: 'a.required_points',
      // sorter: true,
      width: 130,
      align: 'center',
    },
    {
      title: t('适用寄件方式'),
      dataIndex: 'sendType',
      key: 'a.send_type',
      dictType: 'send_type_coupon',
      // sorter: true,
      width: 130,
      align: 'center',
    },
    {
      title: t('适用快递'),
      dataIndex: 'courierName',
      key: 'a.courier_name',
      // sorter: true,
      width: 130,
      align: 'left',
    },
    {
      title: t('有效期'),
      dataIndex: 'validDays',
      key: 'a.valid_days',
      // sorter: true,
      width: 90,
      align: 'center',
      format: (text) => text + '天',
    },
    {
      title: t('状态'),
      dataIndex: 'status',
      key: 'a.status',
      // sorter: true,
      width: 130,
      align: 'center',
      dictType: 'coupon_status',
    },
    // {
    //   title: t('更新时间'),
    //   dataIndex: 'updateDate',
    //   key: 'a.update_date',
    //   sorter: true,
    //   width: 130,
    //   align: 'center',
    // },
  ];

  const actionColumn: BasicColumn = {
    width: 160,
    actions: (record: Recordable) => [
      {
        icon: 'clarity:note-edit-line',
        title: t('编辑'),
        onClick: handleForm.bind(this, { id: record.id }),
        auth: 'courier:coupon:edit',
      },
      {
        icon: 'ant-design:delete-outlined',
        color: 'error',
        title: t('删除'),
        popConfirm: {
          title: t('是否确认删除优惠券'),
          confirm: handleDelete.bind(this, record),
        },
        auth: 'courier:coupon:edit',
        ifShow: record.status !== '0',
      },
    ],
  };

  const [registerModal, { openModal }] = useModal();
  const [registerTable, { reload }] = useTable({
    api: couponListData,
    beforeFetch: (params) => {
      params.createDate_gte = params.dateRange[0] || '';
      params.createDate_lte = params.dateRange[1] || '';
      params.couponType = 0;
      return params;
    },
    afterFetch: () => {
      // 清空已选择
      // selectedIds.value = [];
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
        selectedList.value = selectedRows;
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
    const res = await couponDelete(params);
    showMessage(res.msg);
    handleSuccess();
  }

  async function handleBatchDelete() {
    if (!selectedIds.value.length) {
      showMessage('请先勾选');
      return;
    }
    await new Promise<void>((resolve) => {
      createConfirm({
        iconType: 'warning',
        title: '提示',
        content: '确认删除？',
        onOk: () => resolve(),
      });
    });
    const res = await couponBatchDelete({ ids: selectedIds.value.join() });
    showMessage(res.msg);
    handleSuccess();
  }
  async function handleBatchUpdate(status) {
    if (!selectedIds.value.length) {
      showMessage('请先勾选');
      return;
    }
    if (selectedList.value.some((v) => v.status === status)) {
      showMessage(`勾选的优惠券存在已${status == '0' ? '上架' : '下架'}状态，请重新选择`);
      return;
    }
    await new Promise<void>((resolve) => {
      createConfirm({
        iconType: 'warning',
        title: '提示',
        content: `确认${status == '0' ? '上架' : '下架'}？`,
        onOk: () => resolve(),
      });
    });
    const res = await updateStatusByIds({ ids: selectedIds.value.join(), status });
    showMessage(res.msg);
    handleSuccess();
  }

  function handleSuccess() {
    reload();
  }
</script>
