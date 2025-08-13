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
    getContractCustomerFeeList,
    deleteContractCustomerFee,
    bctchDeteleContractCustomerFee,
    getUserList
  } from '/@/api/courier/contractedClient';
  import { useModal } from '/@/components/Modal';
  import { FormProps } from '/@/components/Form';
  import InputForm from './form.vue';
  import { areaListData } from '/@/api/sys/area';
  import { Courier, courierListData } from '/@/api/courier/courier';
  const { t } = useI18n('courier.courierFee');
  const { showMessage, createConfirm } = useMessage();
  const { meta } = unref(router.currentRoute);
  const userList=ref([])
  const getTitle = {
    icon: meta.icon || 'ant-design:book-outlined',
    value: meta.title || t('签约客户价格管理'),
  };
  const courierData=ref([])
  const selectedIds = ref<string[]>([]);
  const searchUser=(input: string, option: any)=>{
    console.log(input,option,'666');
    
    return option.label.toLowerCase().indexOf(input.toLowerCase()) >= 0;
  }
  const searchForm: FormProps = {
    baseColProps: { lg: 4, md: 4 },
    labelWidth: 90,
    schemas: [
      {
        label: t('客户名称'),
        field: 'userCode',
        component: 'Input',
  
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
      {
        label: t('区域类型'),
        field: 'regionType',
        component: 'Select',
        componentProps: {
          dictType: 'region_type',
          allowClear: true,
        },
      },
      {
        label: t('适用区域'),
        field: 'applicableRegion',
        component: 'Select',
        componentProps: {
          api: areaListData,
          allowClear: true,
          // mode: 'multiple',
          // resultField:'data',
          fieldNames: {
            label: 'areaName',
            value: 'areaCode',
          },
          // maxTagCount: 2,
          optionFilterProp: 'areaName',
        },
        // colProps: {
        //   span: 8,
        // },
      },
      {
        label: t('快递公司'),
        field: 'courierId',
        component: 'Select',
        componentProps: {
          options:courierData,
          
        },
      }
    ],
  };

  const tableColumns: BasicColumn[] = [
    {
      title: t('客户名称'),
      dataIndex: 'realName',
      key: 'a.realName',
      width: 130,
      align: 'center',
    },
    {
      title: t('公司名称'),
      dataIndex: 'courierName',
      key: 'a.courier_name',
      sorter: true,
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
      title: t('首重价格（<=1kg或大件>=30kg）'),
      dataIndex: 'initialWeightPrice',
      key: 'a.initial_weight_price',
      sorter: true,
      width: 130,
      align: 'center',
    },
    {
      title: t('首重结算价格（<=1kg或大件>=30kg）'),
      dataIndex: 'initialWeightSettlementPrice',
      key: 'a.initial_weight_settlement_price',
      sorter: true,
      width: 130,
      align: 'center',
    },
    {
      title: t('续重价格/kg'),
      dataIndex: 'additionalWeightPrice',
      key: 'a.additional_weight_price',
      sorter: true,
      width: 130,
      align: 'center',
    },
    {
      title: t('续重结算价格/kg'),
      dataIndex: 'additionalWeightSettlementPrice',
      key: 'a.additional_weight_settlement_price',
      sorter: true,
      width: 130,
      align: 'center',
    },
 
    {
      title: t('区域类型'),
      dataIndex: 'regionType',
      key: 'a.region_type',

      width: 130,
      align: 'center',
      dictType: 'region_type',
    },
    {
      title: t('适用区域'),
      dataIndex: 'applicableRegionName',
      key: 'a.applicable_region',

      width: 130,
      align: 'center',
      ellipsis: false,
    },

  ];

  const actionColumn: BasicColumn = {
    width: 160,
    actions: (record: Recordable) => [
      {
        // icon: 'clarity:note-edit-line',
        label: t('编辑'),
        onClick: handleForm.bind(this, { id: record.id }),
        auth: 'courier:courierFee:edit',
      },
      {
        // icon: 'clarity:note-edit-line',
        label: t('详情'),
        onClick: handleViewForm.bind(this, { id: record.id }),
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
  const InitCourierList=()=>{
    courierListData().then((res) => {  
      console.log(res,'9999');
      
      courierData.value = res.data?.list.map(item=>({
        value:item.id,
        label:item.courierName
      }))

    });
  }
  const InitUserList=async ()=>{
    try {
      const user=await getUserList()
      console.log(user,'getUserList');
      userList.value=user.data.map(item=>({
        label:item.realName,
        value:item.sysUserCode
      }))
      
      
    } catch (error) {
      
    }
  }
  onMounted(()=>{
    InitUserList()
    InitCourierList()
  })
  const [registerModal, { openModal }] = useModal();
  const [registerTable, { reload }] = useTable({
    api: getContractCustomerFeeList,
    beforeFetch: (params) => {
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
    const res = await deleteContractCustomerFee(params);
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
    const res = await bctchDeteleContractCustomerFee({ ids: selectedIds.value.join() });
    showMessage(res.msg);
    handleSuccess();
  }

  function handleSuccess(record?: Recordable) {
    console.log(record);
    reload();
  }
</script>
