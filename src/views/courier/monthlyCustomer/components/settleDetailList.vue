<!-- 结算明细 -->
<template>
  <div class="">
    <BasicTable @register="registerTable">
      <template #tableTitle>
        <Icon :icon="getTitle.icon" class="m-1 pr-1" />
        <span> {{ getTitle.value }} </span>
      </template>

      <template #billingPeriod="{ record }">
        <div class="flex gap-1 justify-center w-100% truncate">
          <span v-if="record.settlementDateStart">{{
            dayjs(record.settlementDateStart).format('YYYY/MM/DD')
          }}</span>
          <i>-</i>
          <span v-if="record.settlementDateEnd">{{
            dayjs(record.settlementDateEnd).format('YYYY/MM/DD')
          }}</span>
        </div>
      </template>
    </BasicTable>
  </div>
</template>

<script lang="ts">
  export default defineComponent({
    name: 'ViewsCourierMonthlyCustomerComponentsSettleDetailList',
  });
</script>

<script lang="ts" setup>
  import { defineComponent, unref } from 'vue';
  import { BasicTable, useTable } from '/@/components/Table';
  import { customeSettleDetailTableColumns, customerSettleDetailForm } from '../index';
  import { Icon } from '/@/components/Icon';
  import { findBillDetailListPageApi } from '/@/api/courier/monthlySettlementStatement';
  import { useRoute } from 'vue-router';
  import { router } from '/@/router';
  import dayjs from 'dayjs';

  const { meta } = unref(router.currentRoute);

  const getTitle = {
    icon: meta.icon || 'ant-design:book-outlined',
    value: meta.title || ('结算明细'),
  };

  const route = useRoute();

  const [registerTable] = useTable({
    api: findBillDetailListPageApi,
    beforeFetch: (params) => {
      const query = route.query;

      const { orderTimeStart, orderTimeEnd } = params;

      if (orderTimeStart && orderTimeEnd) {
        params.orderTimeStart = dayjs(orderTimeStart).startOf('day').format('YYYY-MM-DD HH:mm:ss');
        params.orderTimeEnd = dayjs(orderTimeEnd).endOf('day').format('YYYY-MM-DD HH:mm:ss');
      }

      params = {
        ...params,
        ...query,
      };
      return params;
    },
    afterFetch: (data) => {},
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

    columns: customeSettleDetailTableColumns,
    formConfig: customerSettleDetailForm(),
    // showTableSetting: true,
    useSearchForm: true,
    canResize: true,
  });
</script>

<style lang="less" scoped></style>
