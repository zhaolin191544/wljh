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
    </BasicTable>
    <InputForm @register="registerModal" @success="handleSuccess" />
  </div>
</template>
<script lang="ts" setup name="ViewsCourierCourierFeeList">
  import { ref, unref ,onMounted} from 'vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicTable, BasicColumn, useTable } from '/@/components/Table';
  import {
    batchDeteleAppUser,
    getUserListData,
    deleteAppUser
  } from '/@/api/courier/contractedClient';
  import { useModal } from '/@/components/Modal';
  import { FormProps } from '/@/components/Form';
  import InputForm from './form.vue';
  import dayjs from 'dayjs';

  const { t } = useI18n('courier.courierFee');
  const { showMessage, createConfirm } = useMessage();
  const { meta } = unref(router.currentRoute);

  const getTitle = {
    icon: meta.icon || 'ant-design:book-outlined',
    value: meta.title || t('推广员列表'),
  };

  const selectedIds = ref<string[]>([]);

  const searchForm: FormProps = {
    baseColProps: { lg: 6, md: 6 },
    labelWidth: 90,
    schemas: [
      {
        label: t('创建时间'),
        field: 'createDate',
        component: 'RangePicker',
        componentProps:{

        }
      },
      {
        label: t('推广员名称'),
        field: 'realName',
        component: 'Input',
        componentProps:{
   
        }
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
    fieldMapToTime: [['createDate', ['createDate_gte', 'createDate_lte']]],
  };

  const tableColumns: BasicColumn[] = [
    {
      title: t('创建时间'),
      dataIndex: 'createDate',
      key: 'a.createDate',

      width: 130,
      align: 'center',
    },
    {
      title: t('推广员姓名'),
      dataIndex: 'realName',
      key: 'a.realName',
      width: 130,
      align: 'center',
    },
    {
      title: t('手机号码'),
      dataIndex: 'phoneNumber',
      key: 'a.phoneNumber',
      width: 130,
      align: 'center',
    },
    {
      title: t('邀请码'),
      dataIndex: 'inviteCode',
      key: 'a.inviteCode',
      width: 130,
      align: 'center',
    },
  ];

  const actionColumn: BasicColumn = {
    width: 160,
    actions: (record: Recordable) => [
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
  const [registerTable, { reload }] = useTable({
    api: getUserListData,
    beforeFetch: (params) => {
      console.log('params', params);
      const { createDate_gte, createDate_lte } = params;
      if (createDate_gte && createDate_lte) {
        params.createDate_gte = dayjs(createDate_gte).startOf('day').format('YYYY-MM-DD HH:mm:ss');
        params.createDate_lte = dayjs(createDate_lte).endOf('day').format('YYYY-MM-DD HH:mm:ss');
      }
      params.authenticationStatus='1'
      params.type='2'
      return params;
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
        console.log(selectedRowKeys);
        selectedIds.value = selectedRowKeys as string[];
        console.log(selectedRows);
      },
    },
  });

  function handleForm(record: Recordable) {
    openModal(true, record);
  }

  function handleViewForm(record: Recordable) {
    record.isEdit=true
    openModal(true, record);
  }

  async function handleDelete(record: Recordable) {
    const params = { id: record.id };
    const res = await deleteAppUser(params);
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
    const res = await batchDeteleAppUser({ ids: selectedIds.value.join() });
    showMessage(res.msg);
    handleSuccess();
  }

  function handleSuccess(record?: Recordable) {
    console.log(record);
    reload();
  }
</script>
