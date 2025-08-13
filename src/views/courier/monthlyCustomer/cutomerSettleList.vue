<!-- 月结用户结算列表 -->
<template>
  <div class="">
    <BasicTable @register="registerTable">
      <template #tableTitle>
        <Icon :icon="getTitle.icon" class="m-1 pr-1" />
        <span> {{ getTitle.value }} </span>
      </template>

      <template #billingPeriod="{ record }">
        <div class="flex gap-1 justify-center">
          <span v-if="record.settlementDateStart">{{
            dayjs(record.settlementDateStart).format('YYYY/MM/DD')
          }}</span>
          <i>-</i>
          <span v-if="record.settlementDateEnd">{{
            dayjs(record.settlementDateEnd).format('YYYY/MM/DD')
          }}</span>
        </div>
      </template>

      <template #action="{ record }">
        <div class="w-100% text-center">
          <a href="javascript:;" class="!text-[#3273fa]" @click="showDetail(record)">账单明细</a>
        </div>
      </template>
    </BasicTable>
  </div>
</template>

<script lang="ts">
  export default defineComponent({
    name: 'ViewsCourierMonthlyCustomerCutomerSettleList',
  });
</script>

<script lang="ts" setup>
  import { defineComponent, unref } from 'vue';
  import { BasicTable, useTable } from '/@/components/Table';
  import { Icon } from '/@/components/Icon';
  import {
    customerSettleForm,
    customeSettleTableColumns,
    customeSettleTableActionColumn,
  } from './index';
  import { customFindListPageApi } from '/@/api/courier/monthlySettlementStatement';
  import { router } from '/@/router';
  import dayjs from 'dayjs';

  const { meta } = unref(router.currentRoute);

  const getTitle = {
    icon: 'ant-design:book-outlined',
    value: meta.title || '月结用户结算',
  };

  const [registerTable] = useTable({
    api: customFindListPageApi,
    beforeFetch: (params) => {
      const {
        billGenerationTimeQueryStart,
        billGenerationTimeQueryEnd,
        settlementDateStart,
        settlementDateEnd,
      } = params;

      if (billGenerationTimeQueryStart && billGenerationTimeQueryEnd) {
        params.billGenerationTimeQueryStart = dayjs(billGenerationTimeQueryStart)
          .startOf('day')
          .format('YYYY-MM-DD HH:mm:ss');
        params.billGenerationTimeQueryEnd = dayjs(billGenerationTimeQueryEnd)
          .endOf('day')
          .format('YYYY-MM-DD HH:mm:ss');
      }

      if (settlementDateStart && settlementDateEnd) {
        params.settlementDateStart = dayjs(settlementDateStart).startOf('day').format('YYYY-MM-DD');
        params.settlementDateEnd = dayjs(settlementDateEnd).endOf('day').format('YYYY-MM-DD');
      }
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

    columns: customeSettleTableColumns,
    actionColumn: customeSettleTableActionColumn,
    formConfig: customerSettleForm,
    // showTableSetting: true,
    useSearchForm: true,
    canResize: true,
  });

  function showDetail(record) {
    console.log('查看明细', record);
    router.push({
      path: '/courier/monthlyCustomer/components/settleDetailList',
      query: {
        settlementDateStart: record.settlementDateStart,
        settlementDateEnd: record.settlementDateEnd,
        userCode: record.userCode,
      },
    });
  }
</script>

<style lang="less" scoped></style>
