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
    companyFeeListData,
    courierProductType,
    DeleteCompanyFeeDetail
  } from '/@/api/courier/PricingStandards.ts';
  import {companyDiscountListData,deleteByIds} from '/@/api/courier/DiscountStandards.ts'
  import { useModal } from '/@/components/Modal';
  import { FormProps } from '/@/components/Form';
  import InputForm from './form.vue';
  import { areaListData } from '/@/api/sys/area';
  import { Courier, courierList } from '/@/api/courier/courier';
  const { t } = useI18n('courier.courierFee');
  const { showMessage, createConfirm } = useMessage();
  const { meta } = unref(router.currentRoute);
  const courierdataList=ref([])
  const getTitle = {
    icon: meta.icon || 'ant-design:book-outlined',
    value: meta.title || t('企业折扣标准'),
  };
  const courierData=ref([])
  const selectedIds = ref<string[]>([]);
  const searchUser=(input: string, option: any)=>{
    console.log(input,option,'666');
    
    return option.label.toLowerCase().indexOf(input.toLowerCase()) >= 0;
  }
  const searchForm: FormProps = {
    baseColProps: { lg: 4, md: 4 },
    labelWidth: 120,
    schemas: [
      {
        label: t('企业名称'),
        field: 'officeName',
        component: 'Input',
  
      },
      {
        label: t('快递公司'),
        field: 'courierId',
        component: 'Select',
        componentProps: {
          options:courierData,
          
        },
      },
      {
        label: t('适用寄件类型'),
        field: 'companySendType',
        component: 'Select',
        componentProps: {
          dictType: 'company_send_type',
          allowClear: true,
        },
      },
      // ，0表示省内，1表示省外，2表示偏远地区，3表示国外


      // {
      //   label: t('快递类型'),
      //   field: 'productType',
      //   component: 'Select',
      //   componentProps: {
      //     options:courierdataList,
          
      //   },
      // },
      {
        label: t('计费规则'),
        field: 'discountWay',
        component: 'Select',
        componentProps: {
          dictType:'company_discount_way'
          
        },
      },
    ],
  };

  const tableColumns: BasicColumn[] = [
    {
      title: t('企业名称'),
      dataIndex: 'officeName',
      key: 'a.officeName',
      width: 130,
      align: 'center',
    },
    {
      title: t('快递公司'),
      dataIndex: 'courierName',
      key: 'a.courier_name',
      sorter: true,
      width: 130,
      align: 'center',
    },
    {
      title: t('适用寄件类型'),
      dataIndex: 'companySendType',
      key: 'a.companySendType',
      dictType:'company_send_type',
      width: 130,
      align: 'center',
    },
    {
      title: t('寄件折扣'),
      dataIndex: 'discount',
      key: 'a.discount',
      sorter: true,
      width: 130,
      align: 'center',
    },


    {
      title: t('计费规则'),
      dataIndex: 'discountWay',
      key: 'a.discountWay',
      dictType:'company_discount_way',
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
    courierList().then((res) => {  
      console.log(res,'9999');
      
      courierData.value = res.data?.map(item=>({
        value:item.id,
        label:item.courierName
      }))

    });
  }
  const InitCourierProductType=async ()=>{
    try {
      const res=await courierProductType()
      console.log(res,'getUserList');
      courierdataList.value=res.data.map(item=>({
        label:item.productName,
        value:item.productType
      }))
      
      
    } catch (error) {
      
    }
  }
  onMounted(()=>{
    InitCourierProductType()
    InitCourierList()
  })
  const [registerModal, { openModal }] = useModal();
  const [registerTable, { reload }] = useTable({
    api: companyDiscountListData,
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
    record.courierdataList=courierdataList.value
    openModal(true, record);
  }

  function handleViewForm(record: Recordable) {
    record.isEdit=true
    openModal(true, record);
  }

  async function handleDelete(record: Recordable) {
    const params = { ids: record.id };
    const res = await deleteByIds(params);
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
    const res = await deleteByIds({ ids: selectedIds.value.join() });
    showMessage(res.msg);
    handleSuccess();
  }

  function handleSuccess(record?: Recordable) {
    console.log(record);
    reload();
  }
</script>
