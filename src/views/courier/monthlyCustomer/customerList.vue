<!-- 月结用户结算列表 -->
<template>
  <div class="">
    <BasicTable @register="registerTable">
      <template #tableTitle>
        <div>
          <Button type="primary" class="!bg-[#1c78f1] !border-[#1c78f1] mr-10px" @click="handleAdd"
            >新增</Button
          >
          <a-button
            v-if="selectedIds.length"
            type="danger"
            @click="handleBatchDelete"
            v-auth="'courier:courier:edit'"
          >
            <Icon icon="ant-design:delete-outlined" color="#fff" /> {{ '批量删除' }}
          </a-button>

          <span class="text-[#999]" v-if="selectedIds.length"
            >（已选中: {{ selectedIds.length }} ）</span
          >
        </div>
      </template>

      <!-- <template #action="{ record }">
        <div class="action">
          
          <Popconfirm @confirm="deleteUser(record)" title="是否确认删除该月结用户？">
            <a href="javascript:;" class="!text-[#3273fa]">删除</a>
          </Popconfirm>
        </div>
      </template> -->
    </BasicTable>
    <InputForm @register="registerModal" @success="handleSuccess" />
  </div>
</template>

<script lang="ts">
  export default defineComponent({
    name: 'ViewsCourierMonthlyCustomerCustomerList',
    components: {
      Button,
      // Popconfirm,
    },
  });
</script>

<script lang="ts" setup>
  import { defineComponent, ref } from 'vue';
  import { BasicColumn, BasicTable, useTable } from '/@/components/Table';
  import { useModal } from '/@/components/Modal';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { customerForm, customeTableColumns } from './index';
  import {
    Button,
    //  Popconfirm
  } from 'ant-design-vue';
  import { Icon } from '/@/components/Icon';
  import {
    findListCustomPageApi,
    deleteMonthlySettlementUser,
    batchDeleteMonthlySettlementUserApi,
  } from '/@/api/courier/monthlySettlementUser';
  import InputForm from './form.vue';
  import dayjs from 'dayjs';

  const selectedIds = ref<string[]>([]);
  const { createConfirm, showMessage } = useMessage();

  const actionColumn: BasicColumn = {
    width: 160,
    actions: (record: Recordable) => [
      {
        icon: 'clarity:note-edit-line',
        title: '编辑',
        onClick: handleEdit.bind(this, record),
        auth: 'courier:monthlySettlementUser:edit',
      },
      {
        icon: 'ant-design:delete-outlined',
        color: 'error',
        title: '删除',
        popConfirm: {
          title: '是否确认删除？',
          confirm: deleteUser.bind(this, record),
        },
        auth: 'courier:monthlySettlementUser:edit',
      },
    ],
  };

  const [registerModal, { openModal }] = useModal();
  const [registerTable, { reload }] = useTable({
    api: findListCustomPageApi,
    beforeFetch: (params) => {
      console.log('params', params);
      const { joinTimeEnd, joinTimeStart } = params;
      if (joinTimeStart && joinTimeEnd) {
        params.joinTimeStart = dayjs(joinTimeStart).startOf('day').format('YYYY-MM-DD HH:mm:ss');
        params.joinTimeEnd = dayjs(joinTimeEnd).endOf('day').format('YYYY-MM-DD HH:mm:ss');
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
    actionColumn: actionColumn,
    columns: customeTableColumns,
    formConfig: customerForm,
    showTableSetting: false,
    useSearchForm: true,
    canResize: true,
    rowSelection: {
      onChange: (selectedRowKeys) => {
        selectedIds.value = selectedRowKeys as string[];
      },
    },
  });

  function handleAdd() {
    openModal(true, {});
  }
  function handleEdit(record) {
    openModal(true, record);
  }

  async function deleteUser(record) {
    try {
      await deleteMonthlySettlementUser({ id: record.id });
      handleSuccess();
    } catch (error) {}
  }

  function handleBatchDelete() {
    createConfirm({
      iconType: 'warning',
      title: '提示',
      cancelText: '取消',
      content: '将删除所选的信息，且不可恢复，确认删除？',
      centered: true,
      async onOk() {
        try {
          await batchDeleteMonthlySettlementUserApi(selectedIds.value);
          handleSuccess();
        } catch (error: any) {
          if (error && error.errorFields) {
            showMessage('删除失败');
          }
        }
      },
    });
  }

  function handleSuccess() {
    reload();
    selectedIds.value = [];
  }
</script>

<style lang="less" scoped>
  .action {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    justify-content: center;

    .divider {
      margin: 0 18px;
      color: #999;
    }
  }
</style>
