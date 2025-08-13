<!--
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author liangyaoye
-->
<template>
  <BasicModal
    v-bind="$attrs"
    :showFooter="true"
    :okAuth="'courier:courierFee:edit'"
    @register="registerModal"
    @ok="handleSubmit"
    width="50%"
  >
    <template #title>
      <Icon :icon="getTitle.icon" class="m-1 pr-1" />
      <span> {{ getTitle.value }} </span>
    </template>
    <BasicForm @register="registerForm">
      <template #form-courierInfo="{ model }">
        <a-select
          v-model:value="model.courierInfo"
          :disabled="isEdit"
          placeholder="请选择快递公司"
          style="width: 100%"
          :filter-option="false"
          :not-found-content="fetching ? undefined : null"
          :options="courierData"
          :field-names="{ value: 'id', label: 'courierName' }"
          label-in-value
          show-search
        >
          <template v-if="fetching" #notFoundContent>
            <a-spin size="small" />
          </template>
        </a-select>
      </template>
      <template #form-orderUserCodeSelect="{ model }">
        <Select
          v-model:value="model.orderUserCode"
          placeholder="请选择"
          :allow-clear="true"
          show-search
          option-filter-prop="label"
          :disabled="isEdit"
        >
          <SelectOption v-for="item in userList" :key="item.sysUserCode" :label="item.realName">
            <div>
              <span>{{ item.realName }}</span>
              <br />
              <span>{{ item.phoneNumber }}</span>
            </div>
          </SelectOption>
        </Select>
      </template>
    </BasicForm>
    <Divider />
    <div class="flex justify-between mb-5">
      <div>推广员信息</div>
      <a-button type="primary" @click="handleAdd">增加</a-button>
    </div>

    <BasicTable @register="registerTable">
      <template #role="{ record }">
        <Select
          v-model:value="record.role"
          placeholder="请选择"
          class="!w-[100%]"
          :allow-clear="true"
          :options="roleList"
        ></Select>
      </template>
      <template #userCode="{ record }">
        <Select
          v-model:value="record.userCode"
          placeholder="请选择"
          class="!w-[100%]"
          :options="userList"
          :allow-clear="true"
          @select="selectUsercode($event, record)"
        ></Select>
      </template>
      <template #phoneNumber="{ record }" v-if="!isEdit">
        <Input
          v-model:value="record.phoneNumber"
          placeholder="手机号码"
          class="!w-[100%]"
          disabled
        />
      </template>
      <template #rate="{ record }">
        <Input
          v-model:value="record.rate"
          placeholder="请输入"
          class="!w-[100%]"
          suffix="%"
          :allow-clear="true"
          :maxlength="8"
          @change="validateRate($event, record)"
        ></Input>
      </template>
      <template #operation="{ record }">
        <div>
          <Popconfirm v-if="tableData.length" title="确定删除吗?" @confirm="onDelete(record.key)">
            <a>删除</a>
          </Popconfirm>
        </div>
      </template>
    </BasicTable>

    <!-- <Table bordered :data-source="tableData" :columns="isEdit ? columnss : columns">
      <template #bodyCell="{ column, text, record }">
        <template v-if="column.dataIndex === 'role'">
          <div class="editable-cell">
            <div v-if="editableData[record.key]" class="editable-cell-input-wrapper">
              <ASelect
                style="width: 150px"
                :options="roleList"
                placeholder="请选择"
                v-model:value="editableData[record.key].role"
                :allow-clear="true"
              >
              </ASelect>
              <check-outlined class="editable-cell-icon-check" @click="save(record.key)" />
            </div>
            <div v-else class="editable-cell-text-wrapper">
              {{ text == '0' ? '主推广员' : text == '1' ? '辅助推广员' : ' ' }}
              <edit-outlined class="editable-cell-icon" @click="edit(record.key)" />
            </div>
          </div>
        </template>
        <template v-else-if="column.dataIndex === 'userCode'">
          <div class="editable-cell">
            <div v-if="editableData[record.key]" class="editable-cell-input-wrapper">
              <ASelect
                style="width: 150px"
                :options="userList"
                placeholder="请选择"
                v-model:value="editableData[record.key].userCode"
                :allow-clear="true"
                @change="onChange"
              >
              </ASelect>
              <check-outlined class="editable-cell-icon-check" @click="save(record.key)" />
            </div>
            <div v-else class="editable-cell-text-wrapper">
              {{ text || ' ' }}
              <edit-outlined class="editable-cell-icon" @click="edit(record.key)" />
            </div>
          </div>
        </template>
        <template v-else-if="column.dataIndex === 'phone'">
          <div class="editable-cell">
            <div v-if="editableData[record.key]" class="editable-cell-input-wrapper">
              <a-input
                v-model:value="editableData[record.key].phone"
                @pressEnter="save(record.key)"
              />
              <check-outlined class="editable-cell-icon-check" @click="save(record.key)" />
            </div>
            <div v-else class="editable-cell-text-wrapper">
              {{ text || ' ' }}
              <edit-outlined class="editable-cell-icon" @click="edit(record.key)" />
            </div>
          </div>
        </template>
        <template v-else-if="column.dataIndex === 'rate'">
          <div class="editable-cell">
            <div v-if="editableData[record.key]" class="editable-cell-input-wrapper">
              <a-input
                suffix="%"
                v-model:value="editableData[record.key].rate"
                @pressEnter="save(record.key)"
              />
              <check-outlined class="editable-cell-icon-check" @click="save(record.key)" />
            </div>
            <div v-else class="editable-cell-text-wrapper">
              {{ text || ' ' }}
              <edit-outlined class="editable-cell-icon" @click="edit(record.key)" />
            </div>
          </div>
        </template>
        <template v-else-if="column.dataIndex === 'operation'">
          <Popconfirm v-if="tableData.length" title="确定删除吗?" @confirm="onDelete(record.key)">
            <a>删除</a>
          </Popconfirm>
        </template>
      </template>
    </Table> -->
  </BasicModal>
</template>
<script lang="ts" setup name="ViewsCourierCourierFeeForm">
  import { ref, unref, computed, onMounted, nextTick } from 'vue';
  import { Select, SelectOption, Spin, Popconfirm, Divider, Input } from 'ant-design-vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicForm, FormSchema, useForm } from '/@/components/Form';
  import { BasicModal, useModalInner } from '/@/components/Modal';
  import { BasicTable, BasicColumn, useTable } from '/@/components/Table';
  import { CourierFee } from '/@/api/courier/courierFee';
  import {
    saveCommission,
    getaAppUser,
    getAppUserlistDataWithoutPage,
    getDetail,
    updateCommission,
  } from '/@/api/courier/commission';

  const emit = defineEmits(['success', 'register']);

  const { t } = useI18n('courier.courierFee');
  const { showMessage } = useMessage();
  const { meta } = unref(router.currentRoute);
  const record = ref<CourierFee>({} as CourierFee);
  const isEdit = ref(false);
  const tableData = ref<any[]>([]);
  const userList = ref<any>([]);
  const userCodeList = ref<any>([]);
  const getTitle = computed(() => ({
    icon: meta.icon || 'ant-design:book-outlined',
    value: isEdit.value ? t('编辑佣金配置') : t('新增佣金配置'),
  }));
  const roleList = [
    {
      label: '主推广员',
      value: '0',
    },
    {
      label: '辅助推广员',
      value: '1',
    },
  ];
  const fetching = ref(false);
  const userData = ref({});
  const count = computed(() => tableData.value.length + 1);
  const courierData = ref<Courier[]>([]);
  const batchNo = ref<string>('');

  // 获取人员列表
  const getUserData = () => {
    getAppUserlistDataWithoutPage({ authenticationStatus: 1, type: 2 }).then((res) => {
      userList.value = res.data.map((item) => ({
        ...item,
        label: item.realName,
        value: item.id,
        // value: item.sysUserCode,
      }));

      console.log(' userList.value', userList.value);

      userData.value = res.data.reduce((acc, item) => {
        acc[item.sysUserCode] = item.realName;
        return acc;
      }, {});
      console.log(' userData.value', userData.value);
    });
    getaAppUser({ type: 1 }).then((res) => {
      userCodeList.value = res.data.list.map((item) => ({
        ...item,
        label: item.sysUserCode,
        // value: item.id,
        value: item.sysUserCode,
      }));
    });
  };
  onMounted(() => {
    getUserData();
  });

  function validateRateInput(value) {
    if (isNaN(value) || !isFinite(value) || parseFloat(value) > 100 || parseFloat(value) < 0) {
      return false;
    } else {
      return true;
    }
  }

  // 删除推广员
  const onDelete = (key: string) => {
    console.log(key, 'key');
    tableData.value = tableData.value.filter((item) => item.key != key);
    console.log(tableData.value, '0000');
  };

  // 添加推广员
  const handleAdd = async () => {
    if (tableData.value.length >= 3) {
      return showMessage({
        content: '最多只能添加3个推广员',
        duration: 1,
      });
    }

    const newData = {
      key: `${count.value}`,
      role: undefined,
      userCode: undefined,
      phoneNumber: '',
      rate: '',
    };
    tableData.value.push(newData);
  };

  const inputFormSchemas: FormSchema[] = [
    {
      label: t('客户名称'),
      field: 'customerName',
      component: 'Input',
      componentProps: {
        disabled: isEdit,
      },

      required: true,
    },

    {
      label: t('总佣金比例'),
      field: 'sumRate',
      component: 'Input',
      componentProps: ({ formModel }) => {
        return {
          maxlength: 8,
          suffix: '%',
          allowClear: true,
          onChange(e) {
            const { value } = e.target;
            if (!validateRateInput(value)) {
              nextTick(() => {
                formModel['sumRate'] = '';
              });
            }
          },
        };
      },
      required: true,
    },

    {
      label: t('下单客户'),
      field: 'orderUserCode',
      slot: 'form-orderUserCodeSelect',
      component: 'Input',
      componentProps: {
        // options:userCodeList,
        // disabled: isEdit,
      },

      required: true,
    },
  ];

  const [registerForm, { resetFields, setFieldsValue, validate }] = useForm({
    labelWidth: 120,
    schemas: inputFormSchemas,
    baseColProps: { lg: 12, md: 12 },
  });

  const columnss: BasicColumn[] = [
    {
      title: '推广员角色',
      dataIndex: 'role',
      width: '20%',
      slot: 'role',
    },
    {
      title: '推广员姓名',
      dataIndex: 'userCode',
      width: '20%',
      slot: 'userCode',
    },

    {
      title: '佣金比例',
      dataIndex: 'rate',
      width: '20%',
      slot: 'rate',
    },
    {
      title: '操作',
      dataIndex: 'operation',
      width: '20%',
      slot: 'operation',
    },
  ];

  const columns: BasicColumn[] = [
    {
      title: '推广员角色',
      dataIndex: 'role',
      width: '20%',
      slot: 'role',
    },
    {
      title: '推广员姓名',
      dataIndex: 'userCode',
      width: '20%',
      slot: 'userCode',
    },
    {
      title: '手机号码',
      dataIndex: 'phoneNumber',
      width: '20%',
      slot: 'phoneNumber',
    },
    {
      title: '佣金比例',
      dataIndex: 'rate',
      width: '20%',
      slot: 'rate',
    },
    {
      title: '操作',
      dataIndex: 'operation',
      width: '20%',
      slot: 'operation',
    },
  ];

  const [registerTable, { setColumns }] = useTable({
    columns: [],
    showTableSetting: false,
    useSearchForm: false,
    indexColumnProps: {
      width: 60,
    },
    canResize: true,
    dataSource: tableData,
    minHeight: 200,
    maxHeight: 200,
    pagination: false,
  });

  const getName = (object, value) => {
    return Object.entries(object).find(([_, val]) => val === value)?.[0];
  };

  // 选择推广员姓名时填充手机号码
  function selectUsercode(id, record) {
    userList.value.forEach((item) => {
      if (item.id === id) {
        record.phoneNumber = item.phoneNumber;
        record.sysUserCode = item.sysUserCode;
      }
    });
    console.log('record', record);
  }

  // 验证佣金比例是否正常
  function validateRate(e, record) {
    const { value } = e.target;
    if (!validateRateInput(value)) {
      nextTick(() => {
        record['rate'] = '';
      });
    }
  }

  const [registerModal, { setModalProps, closeModal }] = useModalInner(async (data) => {
    setModalProps({ loading: true });
    batchNo.value = data.batchNo;

    isEdit.value = data.isEdit;
    data.sumRate = data.maxRate;
    console.log(data, 'data');

    await resetFields();
    const res = await getDetail({ orderUserCode: data.orderUserCode });

    // 根据编辑或者新增设置表格
    if (isEdit.value) {
      setColumns(columnss);
    } else {
      setColumns(columns);
    }

    // TODO：添加sysUserCode字段，用于在保存时获取userCode，避免下拉推官员列表错乱，其value为id，需要手动添加sysUserCode在tableData中
    const list = res.data.map((item, index) => ({
      ...item,
      key: `${index + 1}`,
      userCode: getName(userData.value, item.userName),
      sysUserCode: getName(userData.value, item.userName),
    }));
    for (const item of list) {
      delete item.customerName;
    }
    console.log(list, '999');
    tableData.value = list;
    record.value = (data || {}) as CourierFee;
    record.value.__t = new Date().getTime();
    setFieldsValue(record.value);
    setModalProps({ loading: false });
  });

  async function handleSubmit() {
    try {
      const data = await validate();
      const list = tableData.value.map((item) => {
        return {
          ...item,
          userCode: item.sysUserCode,
          userName: userData.value[item.sysUserCode],
        };
      });

      // 验证是都缺少必要信息
      const allowRequest = validateUser(list);
      if (!allowRequest) return showMessage({ content: '缺少必要信息，请补充完整', duration: 1.5 });

      // 验证是否超过总佣金比例
      const totalRate = list.reduce((pre, item) => {
        return parseFloat(pre) + parseFloat(item.rate);
      }, 0);
      if (totalRate > data.sumRate)
        return showMessage({ content: '推广员佣金比例之和不能超过总佣金比例', duration: 1.5 });

      for (const item of list) {
        delete item.key;
      }
      console.log(list, '1111');
      const params = {
        ...data,
        batchNo: batchNo.value,
        data: list,
      };
      // data.id = record.value.id;

      setModalProps({ confirmLoading: true });
      // const params: any = {
      //   isNewRecord: record.value.isNewRecord,
      //   id: record.value.id,
      // };
      // console.log('submit', params, data, record);
      let res: any = {};
      if (isEdit.value) {
        res = await updateCommission(params);
      } else {
        res = await saveCommission(params);
      }

      if (res.code == '200') {
        showMessage({
          content: res.data,
          duration: 2.5,
        });
        setTimeout(closeModal);
        emit('success', params);
      } else {
        showMessage({
          content: res.msg,
          duration: 2.5,
        });
      }
    } catch (error: any) {
      if (error && error.errorFields) {
        showMessage(t('请填写完整信息！'));
      }
      console.log('error', error);
    } finally {
      setModalProps({ confirmLoading: false });
    }
  }

  // 校验添加的推广员是否字段齐全、以及不能为空
  function validateUser(list: any[]) {
    console.log('validateUser--list', list);
    if (list.length === 0) return false;
    return list.every((item) => {
      if (item.rate && item.role && item.userCode) {
        return true;
      } else {
        return false;
      }
    });
  }
</script>

<style lang="less">
  .editable-cell-input-wrapper {
    display: flex;
    align-items: center;
  }
</style>
