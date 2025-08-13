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
        <a-button type="primary" @click="handleForm({})" v-auth="'courier:courier:edit'">
          <Icon icon="fluent:add-12-filled" /> {{ t('新增') }}
        </a-button>
      </template>
      <template #logo="{ record }">
        <div style="margin-left: 20px">
          <img v-if="record.imgurl" style="width: 50px; height: 50px" :src="record.imgurl" alt="" />
        </div>
      </template>
      <!-- <template #firstColumn="{ record }">
        <a @click="handleForm({ id: record.id })">
          {{ record.courierCode }}
        </a>
      </template> -->
    </BasicTable>
    <InputForm @register="registerModal" @success="handleSuccess" />
  </div>
</template>
<script lang="ts" setup name="ViewsCourierCourierList">
  import { ref, unref } from 'vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicTable, BasicColumn, useTable } from '/@/components/Table';
  import {
    courierDelete,
    courierBatchDelete,
    courierListData,
    getFileInline,
  } from '/@/api/courier/courier';
  import { useModal } from '/@/components/Modal';
  import { FormProps } from '/@/components/Form';
  import InputForm from './form.vue';
  import { useGlobSetting } from '/@/hooks/setting';

  const { t } = useI18n('courier.courier');
  const { showMessage, createConfirm } = useMessage();
  const { meta } = unref(router.currentRoute);
  const { adminPath } = useGlobSetting();
  const url = ref(null);
  const getTitle = {
    icon: meta.icon || 'ant-design:book-outlined',
    value: meta.title || t('快递公司管理'),
  };
  const selectedIds = ref<string[]>([]);

  const searchForm: FormProps = {
    baseColProps: { lg: 6, md: 8 },
    labelWidth: 100,
    schemas: [
      {
        label: t('创建时间'),
        field: 'createDate',
        component: 'RangePicker',
      },
      // {
      //   label: t('快递公司编码'),
      //   field: 'courierCode',
      //   component: 'Input',
      // },
      {
        label: t('公司名称'),
        field: 'courierName',
        component: 'Input',
      },
      // {
      //   label: t('企业名称'),
      //   field: 'companyName',
      //   component: 'Input',
      // },
      // {
      //   label: t('法人姓名'),
      //   field: 'legalPerson',
      //   component: 'Input',
      // },
      // {
      //   label: t('法人电话'),
      //   field: 'legalPhone',
      //   component: 'Input',
      // },
      {
        label: t('关键联系人'),
        field: 'contactPerson',
        component: 'Input',
      },
      // {
      //   label: t('联系人电话'),
      //   field: 'contactPhone',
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
      width: 140,
      align: 'left',
    },
    // {
    //   title: t('快递公司编码'),
    //   dataIndex: 'courierCode',
    //   key: 'a.courier_code',
    //   sorter: true,
    //   width: 230,
    //   align: 'left',
    //   // slot: 'firstColumn',
    // },
    {
      title: t('公司名称'),
      dataIndex: 'courierName',
      key: 'a.courier_name',
      sorter: true,
      width: 130,
      align: 'left',
    },
    {
      title: t('公司编码'),
      dataIndex: 'courierCode',
      key: 'a.courier_code',
      sorter: true,
      width: 130,
      align: 'left',
    },
    // {
    //   title: t('企业名称'),
    //   dataIndex: 'companyName',
    //   key: 'a.company_name',
    //   sorter: true,
    //   width: 130,
    //   align: 'left',
    // },
    {
      title: t('法人'),
      dataIndex: 'legalPerson',
      key: 'a.legal_person',
      sorter: true,
      width: 130,
      align: 'left',
    },
    {
      title: t('法人电话'),
      dataIndex: 'legalPhone',
      key: 'a.legal_phone',
      sorter: true,
      width: 130,
      align: 'left',
    },
    {
      title: t('关键联系人'),
      dataIndex: 'contactPerson',
      key: 'a.contact_person',
      sorter: true,
      width: 130,
      align: 'left',
    },
    {
      title: t('关键联系人电话'),
      dataIndex: 'contactPhone',
      key: 'a.contact_phone',
      sorter: true,
      width: 130,
      align: 'left',
    },

    {
      title: t('公司logo'),
      dataIndex: 'logo',
      width: 100,

      slot: 'logo',
    },
  ];

  const actionColumn: BasicColumn = {
    width: 160,
    actions: (record: Recordable) => [
      {
        // icon: 'clarity:note-edit-line',
        label: t('编辑'),
        onClick: handleForm.bind(this, { id: record.id }),
        auth: 'courier:courier:edit',
      },
      {
        // icon: 'ant-design:delete-outlined',
        color: 'error',
        label: t('删除'),
        popConfirm: {
          title: t('是否确认删除快递公司'),
          confirm: handleDelete.bind(this, record),
        },
        auth: 'courier:courier:edit',
      },
    ],
  };

  const [registerModal, { openModal }] = useModal();
  const [registerTable, { reload }] = useTable({
    api: courierListData,
    beforeFetch: (params) => {
      params.createDate_gte = params.createDate?.[0] || '';
      params.createDate_lte = params.createDate?.[1] || '';
      delete params.createDate;
      return params;
    },
    afterFetch: (data) => {
      data.forEach(async (item) => {
        let imgurl = '';
        if (item.logoFileId) {
          const res = await getFileInline(item.logoFileId);
          imgurl = URL.createObjectURL(res);
          console.log(imgurl, 'imgurl');

          item.imgurl = imgurl;
        }
      });

      // const list = data.map((item, index) => {
      //   return {
      //     ...item,
      //     content: item.content.replace(/<[^>]+>/g,""),
      //   };
      // });
      // return list;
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

  async function handleDelete(record: Recordable) {
    const params = { id: record.id };
    const res = await courierDelete(params);
    showMessage(res.message);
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
    const res = await courierBatchDelete({ ids: selectedIds.value.join() });
    showMessage(res.msg);
    handleSuccess();
  }

  function handleSuccess(record?: Recordable) {
    console.log(record);
    reload();
  }
</script>
