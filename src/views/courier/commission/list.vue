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
          v-auth="'courier:courier:edit'"
        >
          <Icon icon="ant-design:delete-outlined" /> {{ t('批量删除') }}
        </a-button>
        <a-button type="primary" @click="handleForm({})" v-auth="'courier:courierFee:edit'">
          <Icon icon="fluent:add-12-filled" /> {{ t('新增') }}
        </a-button>
      </template>
      <template #firstColumn="{ record }">
        <a @click="handleForm({ id: record.id })">
          {{ record.courierId }}
        </a>
      </template>

      <template #maxRate="{ record }">
        <div>{{ record.maxRate && `${record.maxRate}%` }}</div>
      </template>
    </BasicTable>
    <InputForm @register="registerModal" @success="handleSuccess" />
  </div>
</template>
<script lang="ts" setup name="ViewsCourierCourierFeeList">
  import { onMounted, ref, unref } from 'vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicTable, BasicColumn, useTable } from '/@/components/Table';
  import {
    getUserCommissionConfig,
    deleteCommission,
    getaAppUser
  } from '/@/api/courier/commission';
  import { useModal } from '/@/components/Modal';
  import { FormProps } from '/@/components/Form';
  import InputForm from './form1.vue';


  const { t } = useI18n('courier.courierFee');
  const { showMessage, createConfirm } = useMessage();
  const { meta } = unref(router.currentRoute);

  const getTitle = {
    icon: meta.icon || 'ant-design:book-outlined',
    value: meta.title || t('佣金配置'),
  };

  const selectedIds = ref<string[]>([]);

  const searchForm: FormProps = {
    baseColProps: { lg: 4, md: 4 },
    labelWidth: 90,
    schemas: [
      {
        label: t('创建时间'),

        field: 'dateRange',
        colProps: {
          style: { minWidth: '310px' },
        },
        component: 'RangePicker',
        componentProps: {
          format: 'YYYY-MM-DD',
          valueFormat: 'YYYY-MM-DD',
        },
      },
      {
        label: t('用户名称 '),
        field: 'customerName',
        component: 'Input',
        componentProps: {
 
        },
      },
      // {
      //   label: t('首重价格'),
      //   field: 'initialWeightPrice',
      //   component: 'Input',
      // },
      // {
      //   label: t('续重价格'),
      //   field: 'additionalWeightPrice',
      //   component: 'Input',
      // },
      // ，0表示省内，1表示省外，2表示偏远地区，3表示国外

    ],
    fieldMapToTime: [['dateRange', ['startTime', 'endTime']]],
  };

  const tableColumns: BasicColumn[] = [
  {
      title: t('创建时间'),
      dataIndex: 'startTime',
      key: 'a.startTime',
      sorter: true,
      width: 130,
      align: 'center',
    },
    {
      title: t('用户名称'),
      dataIndex: 'customerName',
      key: 'a.customerName',
      sorter: true,
      width: 130,
      align: 'center',
    },
  
    {
      title: t('佣金比例'),
      dataIndex: 'maxRate',
      key: 'a.maxRate',
      sorter: true,
      width: 130,
      align: 'center',
      slot:'maxRate'
    },
    {
      title: t('主推广员'),
      dataIndex: 'mainUser',
      key: 'a.mainUser',
      sorter: true,
      width: 130,
      align: 'center',

    },
    {
      title: t('辅助推广员'),
      dataIndex: 'auxUser',
      key: 'a.auxUser',
      sorter: true,
      width: 130,
      align: 'center',

    },
  ];

  const actionColumn: BasicColumn = {
    width: 160,
    actions: (record: Recordable) => [
      {
        // icon: 'clarity:note-edit-line',
        label: t('编辑'),
        onClick: handleEditForm.bind(this, record),
        auth: 'courier:courierFee:edit',
      },
      {
        // icon: 'ant-design:delete-outlined',
        color: 'error',
        label: t('删除'),
        popConfirm: {
          title: t('是否确认删除？'),
          confirm: handleDelete.bind(this, record),
        },
        auth: 'courier:courierFee:edit',
      },
    ],
  };

  const [registerModal, { openModal }] = useModal();
  const [registerTable, { reload,clearSelectedRowKeys }] = useTable({
    api: getUserCommissionConfig,
    beforeFetch: (params) => {
      return params;
    },
    afterFetch: (data) => {
      const list = data.map((item, index) => {
        return {
          ...item,
          id: index,
        };
      });
      return list;
    },
    fetchSetting: {
      listField: 'data.list',
      totalField: 'data.count',
    },
    columns: tableColumns,
    actionColumn: actionColumn,
    formConfig: searchForm,
    // showTableSetting: true,
    useSearchForm: true,
    canResize: true,
    rowSelection: {
      onChange: (selectedRowKeys, selectedRows) => {
 
        selectedIds.value = selectedRows.map(item=>item.orderUserCode)
        console.log(selectedRows,'selectedRows');
      },
    },
  });
  
  function handleEditForm(record: Recordable) {
    record.isEdit=true
    console.log("record", record)
    openModal(true, record);
  }
  function handleForm(record: Recordable) {
    record.isEdit=false
    openModal(true, record);
  }
  function handleViewForm(record: Recordable) {
    record.isEdit=true
    openModal(true, record);
  }

  async function handleDelete(record: Recordable) {
    console.log(record,'record');
    
    const params = [record.orderUserCode];
    const res = await deleteCommission(params);
    showMessage(res.msg);
    handleSuccess(record);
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
    const res = await deleteCommission(selectedIds.value);
    showMessage(res.msg);
    handleSuccess();
    clearSelectedRowKeys()
    selectedIds.value=[]
  }

  function handleSuccess(record?: Recordable) {
    console.log(record);
    reload();
  }

</script>
