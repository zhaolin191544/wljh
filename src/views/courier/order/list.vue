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
      <!-- <template #toolbar>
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
      </template> -->
      <template #firstColumn="{ record }">
        <a @click="handleForm({ id: record.id })">
          {{ record.courierId }}
        </a>
      </template>
      <template #form-courierInfo="{ model }">
        <a-select
          v-model:value="model.courierCode"
          placeholder="请选择快递公司"
          style="width: 100%"
          :filter-option="false"
          :not-found-content="fetching ? undefined : null"
          :options="courierData"
          :field-names="{ value: 'courierCode', label: 'courierName' }"
          show-search
          @search="fetchCourierList"
          allowClear
        >
          <template v-if="fetching" #notFoundContent>
            <a-spin size="small" />
          </template>
        </a-select>
      </template>
    </BasicTable>
    <InputForm @register="registerModal" @success="handleSuccess" />
  </div>
</template>
<script lang="ts" setup name="ViewsCourierOrderList">
  import { ref, unref } from 'vue';
  import { Select as ASelect, Spin as ASpin } from 'ant-design-vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  // import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicTable, BasicColumn, useTable } from '/@/components/Table';
  import { courierOrderListData } from '/@/api/courier/order';
  import { useModal } from '/@/components/Modal';
  import { FormProps } from '/@/components/Form';
  import InputForm from './form.vue';
  import { areaTreeData as areaTreeDataApi } from '/@/api/sys/area';
  import { Courier, courierListData } from '/@/api/courier/courier';
  import { debounce } from 'lodash-es';

  const { t } = useI18n('courier.order');
  // const { showMessage, createConfirm } = useMessage();
  const { meta } = unref(router.currentRoute);

  const getTitle = {
    icon: meta.icon || 'ant-design:book-outlined',
    value: meta.title || t('订单管理'),
  };

  // 选择快递公司逻辑
  let lastFetchId = 0;
  const fetching = ref(false);
  const courierData = ref<Courier[]>([]);
  const fetchCourierList = debounce((value) => {
    console.log('fetching courier', value);
    lastFetchId += 1;
    const fetchId = lastFetchId;
    courierData.value = [];
    fetching.value = true;
    courierListData({ courierName: value }).then((res) => {
      if (fetchId !== lastFetchId) {
        // for fetch callback order
        return;
      }
      courierData.value = res.data?.list || [];
      fetching.value = false;
    });
  }, 300);
  fetchCourierList('');

  // 地市选项
  const areaTreeData = ref<Recordable[]>([]);
  const areaMap = ref<any>({});
  areaTreeDataApi().then((res) => {
    console.log(res);
    const parentNodes = res.filter((el) => el.isParent);
    console.log(parentNodes);

    function arrayToTree(arr) {
      arr.sort((a, b) => a.id - b.id);
      const result: any = [];
      const map = {};
      for (const item of arr) {
        const { id, pId } = item;
        map[id] = {
          ...item,
          children: [],
        };
        const treeItem = map[id];
        if (!pId || !map[pId]) {
          result.push(treeItem);
        } else {
          map[pId]?.children.push(treeItem);
        }
      }
      return { result, map };
    }
    const data = arrayToTree(parentNodes);
    areaMap.value = data.map;
    areaTreeData.value = data.result;
  });

  const searchForm: FormProps = {
    baseColProps: { lg: 6, md: 8 },
    labelWidth: 90,
    schemas: [
      {
        label: t('创建时间'),
        field: 'orderTime',
        component: 'RangePicker',
      },
      {
        label: t('快递公司'),
        field: 'courierInfo',
        component: 'Input',
        slot: 'courierInfo',
      },
      {
        label: t('用户类型'),
        field: 'userType',
        component: 'Select',
        componentProps: {
          dictType: 'user_type',
          allowClear: true,
        },
      },
      {
        label: t('寄件类型'),
        field: 'sendType',
        component: 'Select',
        componentProps: {
          dictType: 'send_type',
          allowClear: true,
        },
      },
      {
        label: t('姓名'),
        field: 'personName',
        component: 'Input',
      },
      {
        label: t('地市'),
        field: 'personCity',
        component: 'TreeSelect',
        componentProps: {
          treeData: areaTreeData,
          canSelectParent: false,
          allowClear: true,
        },
      },
      {
        label: t('订单状态'),
        field: 'logisticsStatus',
        component: 'Select',
        componentProps: {
          dictType: 'logistics_status',
          allowClear: true,
        },
      },
      {
        label: t('付款方式'),
        field: 'paymentType',
        component: 'Select',
        componentProps: {
          dictType: 'payment_type',
          allowClear: true,
        },
      },
      {
        label: t('支付状态'),
        field: 'paymentStatus',
        component: 'Select',
        componentProps: {
          dictType: 'payment_status',
          allowClear: true,
        },
      },
    ],
  };

  const tableColumns: BasicColumn[] = [
    {
      title: t('订单号'),
      dataIndex: 'id',
      key: 'a.id',
      // sorter: true,
      width: 170,
      align: 'left',
    },
    {
      title: t('运单号'),
      dataIndex: 'logisticsNumber',
      key: 'a.logistics_number',
      // sorter: true,
      width: 170,
      align: 'left',
    },
    {
      title: t('快递公司'),
      dataIndex: 'courierName',
      key: 'a.courier_name',
      // sorter: true,
      width: 120,
      align: 'left',
    },
    {
      title: t('用户类型'),
      dataIndex: 'userType',
      key: 'a.user_type',
      // sorter: true,
      width: 100,
      align: 'left',
      dictType: 'user_type',
    },
    // {
    //   title: t('快递费用'),
    //   dataIndex: 'actualAmount',
    //   key: 'a.actual_amount',
    //   width: 130,
    //   align: 'center',
    // },
    {
      title: t('支付金额（元）'),
      dataIndex: 'actualAmount',
      key: 'a.actual_amount',
      width: 130,
      align: 'center',
    },
    {
      title: t('重量（kg）'),
      dataIndex: 'stuffWeight',
      key: 'a.stuff_weight',
      width: 130,
      align: 'center',
    },
    {
      title: t('成本金额（元）'),
      dataIndex: 'courierAmount',
      key: 'a.courier_amount',
      width: 130,
      align: 'center',
    },
    {
      title: t('寄件类型'),
      dataIndex: 'sendType',
      key: 'a.send_type',
      width: 130,
      align: 'center',
      dictType: 'send_type',
    },
    {
      title: t('寄件人姓名'),
      dataIndex: 'senderName',
      key: 'a.sender_name',
      width: 130,
      align: 'center',
    },
    {
      title: t('寄件地'),
      dataIndex: 'senderCity',
      key: 'a.sender_city',
      width: 130,
      align: 'center',
    },
    {
      title: t('收件人姓名'),
      dataIndex: 'receiverName',
      key: 'a.receiver_name',
      width: 130,
      align: 'center',
    },
    {
      title: t('收件地'),
      dataIndex: 'receiverCity',
      key: 'a.receiver_city',
      width: 130,
      align: 'center',
    },
    {
      title: t('订单状态'),
      dataIndex: 'logisticsStatus',
      key: 'a.logistics_status',
      width: 130,
      align: 'center',
      dictType: 'logistics_status',
    },
    {
      title: t('付款方式'),
      dataIndex: 'paymentType',
      key: 'a.payment_type',
      width: 130,
      align: 'center',
      dictType: 'payment_type',
    },
    {
      title: t('支付状态'),
      dataIndex: 'paymentStatus',
      key: 'a.payment_status',
      width: 130,
      align: 'center',
      dictType: 'payment_status',
    },
    {
      title: t('下单时间'),
      dataIndex: 'orderTime',
      key: 'a.order_time',
      width: 150,
      align: 'center',
    },
    {
      title: t('支付时间'),
      dataIndex: 'paymentTime',
      key: 'a.payment_time',
      width: 150,
      align: 'center',
    },
    {
      title: t('签收时间'),
      dataIndex: 'completionTime',
      key: 'a.completion_time',
      width: 150,
      align: 'center',
    },
  ];

  // const actionColumn: BasicColumn = {
  //   width: 160,
  //   actions: (record: Recordable) => [
  //     {
  //       icon: 'clarity:note-edit-line',
  //       title: t('编辑'),
  //       onClick: handleForm.bind(this, { id: record.id }),
  //       auth: 'courier:courierFee:edit',
  //     },
  //     {
  //       icon: 'ant-design:delete-outlined',
  //       color: 'error',
  //       title: t('删除'),
  //       popConfirm: {
  //         title: t('是否确认删除？'),
  //         confirm: handleDelete.bind(this, record),
  //       },
  //       auth: 'courier:courierFee:edit',
  //     },
  //   ],
  // };

  const [registerModal, { openModal }] = useModal();
  const [registerTable, { reload }] = useTable({
    api: courierOrderListData,
    beforeFetch: (params) => {
      params.orderTime_gte = params.orderTime?.[0] || '';
      params.orderTime_lte = params.orderTime?.[1] || '';

      // 修改时分秒
      params.orderTime_gte = params.orderTime_gte.slice(0, 10) + ' 00:00:00';
      params.orderTime_lte = params.orderTime_lte.slice(0, 10) + ' 23:59:59';
      delete params.orderTime;

      // console.log(areaMap.value[params.personCity]);
      if (params.personCity) {
        params.personCity = areaMap.value[params.personCity].name;
      }
      return params;
    },
    fetchSetting: {
      listField: 'data.list',
      totalField: 'data.count',
    },
    columns: tableColumns,
    // actionColumn: actionColumn,
    formConfig: searchForm,
    // showTableSetting: true,
    useSearchForm: true,
    canResize: true,
    // rowSelection: {
    //   onChange: (selectedRowKeys, selectedRows) => {
    //     console.log(selectedRowKeys);
    //     selectedIds.value = selectedRowKeys as string[];
    //     console.log(selectedRows);
    //   },
    // },
  });

  function handleForm(record: Recordable) {
    openModal(true, record);
  }

  // async function handleDelete(record: Recordable) {
  //   const params = { id: record.id };
  //   const res = await courierFeeDelete(params);
  //   showMessage(res.msg);
  //   handleSuccess(record);
  // }

  // async function handleBatchDelete() {
  //   await new Promise<void>((resolve) => {
  //     createConfirm({
  //       iconType: 'warning',
  //       title: '提示',
  //       content: '确认删除？',
  //       onOk: () => resolve(),
  //     });
  //   });
  //   const res = await courierFeeBatchDelete({ ids: selectedIds.value.join() });
  //   showMessage(res.msg);
  //   handleSuccess();
  // }

  function handleSuccess(record?: Recordable) {
    console.log(record);
    reload();
  }
</script>
