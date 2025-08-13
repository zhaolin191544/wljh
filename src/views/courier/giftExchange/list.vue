<!--
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author ThinkGem
-->
<template>
  <div>
    <BasicTable @register="registerTable">
      <template #tableTitle>
        <Icon :icon="getTitle.icon" class="m-1 pr-1" />
        <span> {{ getTitle.value }} </span>
      </template>
      <template #toolbar>
        <a-button type="primary" class="button_handle" @click="handleExport()">
          <Icon icon="ant-design:download-outlined" />{{ t('导出') }}
        </a-button>
      </template>
      <template #imageSlot="{ record }">
         <div v-if="record.picId">
          <a-image style="width:80px;"  :src="ctxAdminPath+postUrl+record.picId" alt="图片" />
         </div>
      </template>
    </BasicTable>
    <InputForm @register="registerDrawer" @success="handleSuccess" />
    <sendImport @register="updateImportModal" @success="handleSuccess"/>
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
  import { useGlobSetting } from '/@/hooks/setting';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { downloadByUrl } from '/@/utils/file/download';
  import { BasicTable, BasicColumn, useTable } from '/@/components/Table';
  import { InputNumber, message, Empty as AEmpty, Image as AImage, Select, SelectOption} from 'ant-design-vue';
  import { getExchangeOrder,getOrderStatusDict } from '/@/api/courier/order';
  // import { useDrawer } from '/@/components/Drawer';
  import { useModal } from '/@/components/Modal';
  import { FormProps } from '/@/components/Form';
  import InputForm from './form.vue';
  import sendImport from './sendForm.vue';
  import { getSM4Sign } from '/@/utils/sm4.js';
  const { t } = useI18n('sys.empUser');
  const { showMessage } = useMessage();
  const { ctxAdminPath } = useGlobSetting();
  const getTitle = {
    value: router.currentRoute.value.meta.title || t('兑换订单列表'),
  };
  const postUrl = ref('/courier/file/inline/')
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
        label: t('订单号'),
        field: 'id',
        component: 'Input',
        componentProps: {
          allowClear: true,
        },
      },
      {
        label: t('礼品名称'),
        field: 'productName',
        component: 'Input',
        componentProps: {
          allowClear: true,
        },
      },
      {
        label: t('收件人姓名'),
        field: 'receiverName',
        component: 'Input',
        componentProps: {
          allowClear: true,
        },
      },
      {
        label: t('收件人号码'),
        field: 'receiverPhone',
        component: 'Input',
        componentProps: {
          allowClear: true,
        },
      },
      {
        label: t('收件地址'),
        field: 'receiverAddress',
        component: 'Input',
        componentProps: {
          allowClear: true,
        },
      },
      {
        label: t('状态'),
        field: 'orderStatus',
        component: 'Select',
        componentProps: {
          api: getOrderStatusDict,
          allowClear: true,
          resultField: 'data',
          fieldNames: { value: 'dictValue', label: 'dictLabel' },
          labelInValue: true,
          immediate: true,
        }
      },
    ],
  };

  const tableColumns: BasicColumn[] = [
    {
      title: t('下单时间'),
      dataIndex: 'createDate',
      key: 'a.create_date',
      sorter: true,
      width: 150,
      
    },
    {
      title: t('订单号'),
      dataIndex: 'id',
      key: 'a.id',
      sorter: true,
      width: 180,
    },
    {
      title: t('礼品名称'),
      dataIndex: 'productName',
      key: 'a.product_name',
      sorter: true,
      width: 150
    },
    {
      title: t('礼品图片'),
      dataIndex: 'picId',
      key: 'a.picId',
      slot: 'imageSlot',
      width: 120
    },
    {
      title: t('数量'),
      dataIndex: 'num',
      key: 'c.num',
      width: 60,
    },
    {
      title: t('收件人姓名'),
      dataIndex: 'receiverName',
      key: 'a.receiver_name',
      // sorter: true,
      width: 100,
    },
    {
      title: t('收件人号码'),
      dataIndex: 'receiverPhone',
      key: 'a.receiverPhone',
      // sorter: true,
      width: 120,
    },
    {
      title: t('收件地址'),
      dataIndex: 'receiverAddress',
      key: 'receiver_address',
      // sorter: true,
    },
    {
      title: t('状态'),
      dataIndex: 'orderStatusStr',
      key: 'a.orderStatusStr',
      width: 80,
    },
    {
      title: t('寄件订单编号'),
      dataIndex: 'printOrderId',
      key: 'a.printOrderId',
      width: 180,
      // sorter: true,
    },
    {
      title: t('快递公司'),
      dataIndex: 'courierName',
      key: 'order_id',
    },
  ];

  const actionColumn: BasicColumn = {
    width: 160,
    actions: (record: Recordable) => [
      {
        // icon: 'clarity:note-edit-line',
        label: t('发货'),
        onClick: handleSendForm.bind(this, record),
        ifShow: record.orderStatus === '-1'
        // type: 'primary',
      },
      {
        // icon: 'clarity:note-edit-line',
        label: t('详情'),
        onClick: handleForm.bind(this, { record: record}),
        // ifShow: record.productStatus === '0'
        // type: 'primary',
      }
    ],
  };

  const [registerDrawer, { openModal: openDrawer }] = useModal();
  const [registerTable, { reload, getForm,getSelectRowKeys,clearSelectedRowKeys, }] = useTable({
    api: getExchangeOrder,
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
  });

  function handleForm(record: Recordable) {
    openDrawer(true, record);
  }
  const [updateImportModal, { openModal: sendModal }] = useModal();
  // 发送
  function handleSendForm(record) {
    sendModal(true, record) 
  }
  async function handleExport() {
    let res = await getForm().validate()
    const { ctxAdminPath } = useGlobSetting();
    // downloadByUrl({
    //   url: ctxAdminPath + `/courier/exchangeOrder/exportExchangeOrder?createDate_gte=${res.createDate?.[0] || ''}
    //   &createDate_lte=${res.createDate?.[1] || ''}&id=${res.id}&goodsName=${res.goodsName}&receiverName=${res.receiverName}
    //   &receiverPhone=${res.receiverPhone}&orderStatus=${res.orderStatus}&receiverAddress=${res.receiverAddress}`,
    //   target: '_self',
    // });
    const url =  ctxAdminPath + `/courier/exchangeOrder/exportExchangeOrder?createDate_gte=${res.createDate?.[0] || ''}
      &createDate_lte=${res.createDate?.[1] || ''}&id=${res.id}&goodsName=${res.goodsName}&receiverName=${res.receiverName}
      &receiverPhone=${res.receiverPhone}&orderStatus=${res.orderStatus}&receiverAddress=${res.receiverAddress}`
    const { timestamp, sign } = getSM4Sign();
    const headers = {
      'X-Sign': sign,
      'X-Timestamp': timestamp
    }
    const filename = '兑换列表.xlsx'
    downloadFile(url,headers,filename)
  }
  function downloadFile(url,headers,filename){
    fetch(url,{
      method:'GET',
      headers: headers
    })
    .then(respone => respone.blob())
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    })
    .catch(error=> {
      console.error('下载失败:',error)
    })
  }
  function handleSuccess(_record: Recordable) {
    reload();
  }
</script>
<style lang="less" scoped>
  // .button_handle:hover{
  //   border: 0;
  //   background: #F7665B;
  //   color: #fff;
  // }
  // :deep(.ant-checkbox-checked .ant-checkbox-inner){
  //   background: #F7665B;
  //   color: #fff;
  //   border: 0;
  // }
  // :deep(.ant-checkbox-inner:hover){
  //   border-top: 0 !important;
  // }
  // :deep(.ant-checkbox-inner::after){
  //   background: #F7665B;
  // }
</style>