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
          type="danger"
          @click="handleBatchDelete"
          v-auth="'courier:couponCategory:edit'"
        >
          <Icon icon="ant-design:delete-outlined" /> {{ t('批量删除') }}
        </a-button>
        <a-button type="primary" @click="handleForm({})" v-auth="'courier:couponCategory:edit'">
          <Icon icon="fluent:add-12-filled" /> {{ t('新增') }}
        </a-button>
      </template>
      <template #firstColumn="{ record }">
        <a @click="handleForm({ id: record.id })">
          {{ record.categoryName }}
        </a>
      </template>
    </BasicTable>
    <InputForm @register="registerModal" @success="handleSuccess" />
  </div>
</template>
<script lang="ts" setup name="ViewsCourierCouponCategoryList">
  import { ref, unref } from 'vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicTable, BasicColumn, useTable } from '/@/components/Table';
  import {
    couponCategoryBatchDelete,
    couponCategoryDelete,
    couponCategoryListData,
  } from '/@/api/courier/coupon';
  import { useModal } from '/@/components/Modal';
  import { FormProps } from '/@/components/Form';
  import InputForm from './form.vue';

  const { t } = useI18n('courier.couponCategory');
  const { showMessage, createConfirm } = useMessage();
  const { meta } = unref(router.currentRoute);

  const getTitle = {
    icon: meta.icon || 'ant-design:book-outlined',
    value: meta.title || t('优惠券类别管理'),
  };

  const selectedIds = ref<string[]>([]);

  const searchForm: FormProps = {
    baseColProps: { lg: 6, md: 8 },
    labelWidth: 90,
    schemas: [
      {
        label: t('创建时间'),
        field: 'createDate',
        component: 'RangePicker',
      },
      {
        label: t('类别名称'),
        field: 'categoryName',
        component: 'Input',
      },
      // {
      //   label: t('状态'),
      //   field: 'status',
      //   component: 'Input',
      // },
    ],
  };

  const tableColumns: BasicColumn[] = [
    {
      title: t('创建时间'),
      dataIndex: 'createDate',
      key: 'a.create_date',
      sorter: true,
      width: 130,
      align: 'center',
    },
    {
      title: t('类别名称'),
      dataIndex: 'categoryName',
      key: 'a.category_name',
      sorter: true,
      width: 230,
      align: 'left',
      slot: 'firstColumn',
    },
    // {
    //   title: t('状态'),
    //   dataIndex: 'status',
    //   key: 'a.status',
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
        auth: 'courier:couponCategory:edit',
      },
      {
        icon: 'ant-design:delete-outlined',
        color: 'error',
        title: t('删除优惠券类别'),
        popConfirm: {
          title: t('是否确认删除优惠券类别'),
          confirm: handleDelete.bind(this, record),
        },
        auth: 'courier:couponCategory:edit',
      },
    ],
  };

  const [registerModal, { openModal }] = useModal();
  const [registerTable, { reload }] = useTable({
    api: couponCategoryListData,
    beforeFetch: (params) => {
      params.createDate_gte = params.createDate[0] || '';
      params.createDate_lte = params.createDate[1] || '';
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
    const res = await couponCategoryDelete(params);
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
    const res = await couponCategoryBatchDelete({ ids: selectedIds.value.join() });
    showMessage(res.msg);
    handleSuccess();
  }

  function handleSuccess() {
    reload();
  }
</script>
