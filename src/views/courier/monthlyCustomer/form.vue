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
    wrap-class-name="monthly-form-modal"
    :after-close="reset"
  >
    <template #title>
      <span class="title"> {{ getTitle.value }} </span>
    </template>

    <BasicForm @register="registerForm">
      <template #userName>
        <Select
          :showSearch="true"
          @search="handleSearchUser"
          :allowClear="true"
          :options="userList"
          option-label-prop="realName"
          option-filter-prop="label"
          @select="selectOption"
          @clear="handleClear"
          placeholder="请输入"
          :on-popup-scroll="handleScroll"
          v-model:value="selectVal"
        >
        </Select>
      </template>
    </BasicForm>
  </BasicModal>
</template>

<script lang="ts">
  export default defineComponent({
    components: {
      AutoComplete,
      Input,
    },
  });
</script>

<script lang="ts" setup name="ViewsCourierCourierFeeForm">
  import { ref, unref, computed, defineComponent } from 'vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { AutoComplete, Input, Select } from 'ant-design-vue';
  import { BasicForm, FormSchema, useForm } from '/@/components/Form';
  import { BasicModal, useModalInner } from '/@/components/Modal';
  import { getCustomListDataApi } from '/@/api/courier/appUser';
  import {
    MonthlySettlement,
    getMonthlySettlementUser,
    saveMonthlySettlementUser,
  } from '/@/api/courier/monthlySettlementUser';
  import { debounce } from 'lodash';

  const emit = defineEmits(['success', 'register']);
  const { t } = useI18n('courier.courierFee');
  const { showMessage } = useMessage();
  const { meta } = unref(router.currentRoute);

  const userList = ref<any[]>([]); // 下拉数据
  const addParams = ref<any>({}); // 选择的下拉人员数据
  const inputVal = ref<string>(''); // 暂存的输入框数据
  const selectVal = ref<any>(undefined); // 双向绑定value
  const hasMore = ref<boolean>(true); // 是否还有数据

  const pageNo = ref<number>(1);
  const pageSize = ref<number>(20);

  const record = ref<MonthlySettlement>({} as MonthlySettlement);
  const getTitle = computed(() => ({
    icon: meta.icon || 'ant-design:book-outlined',
    value: record.value.id ? t('新增') : t('新增'),
  }));

  const inputFormSchemas: FormSchema[] = [
    {
      label: t('客户名称'),
      field: 'userName',
      component: 'Input',
      slot: 'userName',
      required: true,
    },
    {
      label: t('手机号码'),
      field: 'phoneNumber',
      component: 'Input',
      required: true,
      componentProps: {
        disabled: true,
        placeHolder: '手机号码',
      },
    },
    {
      label: t('用户类型'),
      field: 'userType',
      defaultValue: '月结用户',
      component: 'Input',
      componentProps: {
        disabled: true,
      },
      required: true,
    },
    {
      label: t('限额'),
      field: 'amountLimit',
      component: 'Input',
      componentProps: {
        maxlength: 8,
        suffix: '元',
      },
      rules: [{ required: true }, { pattern: /^\d+$/, message: t('请输入一个正整数') }],
    },
  ];

  const [registerForm, { setFieldsValue, validate, resetFields }] = useForm({
    labelWidth: 100,
    schemas: inputFormSchemas,
    baseColProps: { lg: 12, md: 12 },
  });

  const [registerModal, { setModalProps, closeModal }] = useModalInner(async (data) => {
    setModalProps({ loading: true });
    await reset();
    console.log('record', data);
    if (data.id) {
      const res = await getMonthlySettlementUser(data);
      record.value = (res.data || {}) as MonthlySettlement;
      record.value.__t = new Date().getTime();
      selectVal.value = res.data.userName || '';
      searchRequest(res.data?.userName || '');
    } else {
      searchRequest('');
      record.value = { isNewRecord: true } as MonthlySettlement;
    }
    setFieldsValue(record.value);
    setModalProps({ loading: false });
  });

  function selectOption(id) {
    addParams.value = userList.value.find((item) => item.id === id);
    setFieldsValue({
      phoneNumber: addParams.value.phoneNumber,
      userName: addParams.value.realName,
    }); // 过滤验证规则
  }

  function handleClear() {
    reset();
    searchRequest('');
  }

  // 输入获取用户数据
  async function searchRequest(val) {
    const res = await getCustomListDataApi({
      realName: val,
      authenticationStatus: '1',
      type: 1,
      pageNo: pageNo.value,
      pageSize: pageSize.value,
    });

    const { data } = res;

    if (data) {
      const object = (item: any = {}) => ({
        ...item,
        value: item.id,
        label: `${item.realName || item.nickName}(${item.phoneNumber})`,
      });

      if (pageNo.value === 1) {
        userList.value = data?.list?.map((item) => object(item)) || [];
      } else {
        data?.list?.forEach((item) => userList.value.push(object(item)));
      }

      hasMore.value = data.count > data.pageNo * data.pageSize;
    }
  }

  // 防抖输入
  const handleSearchUser = debounce((val) => {
    inputVal.value = val;
    searchRequest(val);
  }, 500);

  // 滚动分页
  function handleScroll(e) {
    const { target } = e;
    const { scrollTop, scrollHeight, offsetHeight } = target;
    if (scrollTop + offsetHeight + 2 >= scrollHeight) {
      console.log('12121, 滚动触发');
      if (hasMore.value) {
        pageNo.value++;
        searchRequest(inputVal.value);
      }
    }
  }

  // 确认保存
  async function handleSubmit() {
    try {
      const data = await validate();
      console.log('data,', data);
      console.log('record,', record.value);
      const params = Object.assign({}, record.value, data, {
        userCode: addParams.value.sysUserCode || record.value.userCode,
        userType: '1',
      });
      console.log('params,', params);
      const res = await saveMonthlySettlementUser(params);

      if (res.code === '200') {
        showMessage('保存用户成功');
        emit('success');
        await reset();
        closeModal();
      } else {
        showMessage(res.msg);
      }
    } catch (error: any) {
      if (error && error.errorFields) {
        showMessage(t('保存出错'));
      }
    } finally {
      setModalProps({ confirmLoading: false });
    }
  }

  async function reset() {
    resetFields();
    selectVal.value = undefined;
    userList.value = [];
    addParams.value = {};
    pageNo.value = 1;
    pageSize.value = 20;
    hasMore.value = true;
    inputVal.value = '';
  }
</script>

<style lang="less">
  .monthly-form-modal {
    .ant-modal {
      width: 640px;

      .ant-input {
        color: #000 !important;
      }
    }
  }
</style>

<style lang="less" scoped>
  .title {
    display: flex;
    font-weight: bold;
    &::before {
      content: ' ';
      width: 0;
      margin-right: 12px;
      border-left: 2px solid #1c78f1;
    }
  }
</style>
