<!--
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author ThinkGem
-->
<template>
  <div>
    <BasicTable @register="registerTable">
      <template #form-provinceSlot="data">
          <Select 
            v-model:value="data.model.province" 
            :options="provinceOptions"
            allow-clear
            @change="handleChengCity(data.model.province)"
          />

      </template>
      <template #form-citySlot="data">
          <Select 
            v-model:value="data.model.city" 
            :options="cityOptions"
            allow-clear
          />

      </template>
      <template #tableTitle>
        <Icon :icon="getTitle.icon" class="m-1 pr-1" />
        <span> {{ getTitle.value }} </span>
      </template>
      <template #toolbar>
        <a-button type="primary" class="button_handle" @click="handleForm({ op: 'add' })">
          <Icon icon="fluent:add-12-filled" />{{ t('新增') }}
        </a-button>
      </template>
    </BasicTable>
    <InputForm @register="registerDrawer" @success="handleSuccess" />
    <!-- <UpdateImport @register="updateImportModal" @success="handleSuccess" @submit="handleProductSubmit" :title="title" /> -->
  </div>
</template>
<script lang="ts">
  export default defineComponent({
    name: 'ViewsSysEmpUserList',
  });
</script>
<script lang="ts" setup>
  import { defineComponent, onMounted, watch, ref } from 'vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicTable, BasicColumn, useTable } from '/@/components/Table';
  import { InputNumber, message, Empty as AEmpty, Image as AImage, Select} from 'ant-design-vue';
  import { depositoryListData,deleteByIds } from '/@/api/courier/present';
  import { areaListData } from '/@/api/sys/area';
  // import { useDrawer } from '/@/components/Drawer';
  import { useModal } from '/@/components/Modal';
  import { FormProps } from '/@/components/Form';
  import InputForm from './form.vue';
  // import UpdateImport from './updateImport.vue';
  const { t } = useI18n('sys.empUser');
  const { showMessage } = useMessage();
  const getTitle = {
    icon: router.currentRoute.value.meta.icon || 'simple-line-icons:user',
    value: router.currentRoute.value.meta.title || t('仓库管理'),
  };
  const provinceOptions = ref()
  const cityOptions = ref()
  // const postList = ref<Recordable>([]);
  // const roleList = ref<Recordable>([]);
  const searchForm: FormProps = {
    baseColProps: { lg: 6, md: 8 },
    labelWidth: 80,
    schemas: [
      {
        label: t('创建时间'),
        field: 'createDate',
        component: 'RangePicker',
      },
      {
        label: t('仓库名称'),
        field: 'name',
        component: 'Input',
      },
      {
        label: t('省份'),
        field: 'province',
        component: 'Select',
        componentProps: {
          allowClear: true,
        },
        slot: 'provinceSlot'
      },
      {
        label: t('地市'),
        field: 'city',
        component: 'Select',
        componentProps: {
        },
        slot: 'citySlot'
      },
      {
        label: t('详细地址'),
        field: 'address',
        component: 'Input',
      },
      {
        label: t('管理员'),
        field: 'senderName',
        component: 'Input',
      },
    ],
  };

  const tableColumns: BasicColumn[] = [
    {
      title: t('创建时间'),
      dataIndex: 'createDate',
      key: 'a.createDate',
      width: 100,
      
    },
    {
      title: t('仓库名称'),
      dataIndex: 'name',
      key: 'a.name',
      width: 100,
    },
    {
      title: t('省份'),
      dataIndex: 'provinceName',
      key: 'a.province',
      width: 100,
    },
    {
      title: t('地市'),
      dataIndex: 'cityName',
      key: 'a.city',
      sorter: true,
      width: 80
    },
    {
      title: t('区/县'),
      dataIndex: 'districtName',
      key: 'a.districtName',
      width: 80
    },
    {
      title: t('详细地址'),
      dataIndex: 'address',
      key: 'a.address',
      width: 180
    },
    {
      title: t('管理员'),
      dataIndex: 'senderName',
      key: 'a.senderName',
      width: 80
    },
    {
      title: t('管理员电话'),
      dataIndex: 'senderPhone',
      key: 'c.senderPhone',
      width: 80,
    },
  ];

  const actionColumn: BasicColumn = {
    width: 160,
    actions: (record: Recordable) => [
      {
        // icon: 'clarity:note-edit-line',
        label: t('编辑'),
        onClick: handleForm.bind(this, { record: record, op: 'edit' }),
        // ifShow: record.productStatus === '0'
        // type: 'primary',
      },
      {
        // icon: 'ant-design:stop-outlined',
        color: 'error',
        label: t('删除'),
        popConfirm: {
          title: t('是否确认删除该仓库'),
          confirm: handleDeleteGoods.bind(this, record.id),
        },
        // ifShow: record.productStatus === '0'
      }
    ],
  };

  const [registerDrawer, { openModal: openDrawer }] = useModal();
  // const [registerAuthDataSourceDrawer, { openDrawer: openAuthDataScopeDrawer }] = useDrawer();
  const [registerTable, { reload, getForm,getSelectRowKeys,clearSelectedRowKeys }] = useTable({
    api: depositoryListData,
    beforeFetch: (params) => {
      params.createDate_gte = params.createDate?.[0] || '';
      params.createDate_lte = params.createDate?.[1] || '';
      params.createDate = undefined
      return params;
    },
    fetchSetting: {
      listField: 'data.list',
      totalField: 'data.count',
    },
    clickToRowSelect: false,
    rowSelection: { type: 'checkbox' },
    immediate: false,
    columns: tableColumns,
    actionColumn: actionColumn,
    formConfig: searchForm,
    showTableSetting: true,
    useSearchForm: true,
    canResize: true,
    // pagination: { defaultPageSize: 10 },
  });

  onMounted(async () => {
    reload();
    let res:any  = await areaListData()
    provinceOptions.value = res? res.map(item => {
      return {
        value: item.areaCode,
        label: item.areaName
      }
    }) : []
  });
  async function handleChengCity(code) {
    let res:any  = await areaListData({parentCode: code})
    cityOptions.value = res? res.map(item => {
      return {
        value: item.areaCode,
        label: item.areaName
      }
    }) : []
  }
  function handleForm(record: Recordable) {
    openDrawer(true, record);
  }
  const [registerImportModal, { openModal: importModal }] = useModal();
  const [updateImportModal, { openModal: updateModal }] = useModal();
  function handleImport() {
    importModal(true, {});
  }
  // 删除当前仓库
  const handleDeleteGoods = async(record) => {
     let res = await deleteByIds({ids:record}) 
     showMessage(res.msg);
     reload();
  }
  function handleSuccess(_record: Recordable) {
    reload();
  }
</script>
<style lang="less" scoped>

</style>