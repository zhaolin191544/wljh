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
    width="60%"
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
          @search="fetchCourierList"
        >
          <template v-if="fetching" #notFoundContent>
            <a-spin size="small" />
          </template>
        </a-select>
      </template>
    </BasicForm>
  </BasicModal>
</template>
<script lang="ts" setup name="ViewsCourierCourierFeeForm">
  import { ref, unref, computed } from 'vue';
  import { Select as ASelect, Spin as ASpin } from 'ant-design-vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicForm, FormSchema, useForm } from '/@/components/Form';
  import { BasicModal, useModalInner } from '/@/components/Modal';
  import { CourierFee, courierFeeSave, courierFeeForm } from '/@/api/courier/courierFee';
  import { areaListData } from '/@/api/sys/area';
  import { Courier, courierListData } from '/@/api/courier/courier';
  import { debounce } from 'lodash-es';

  const emit = defineEmits(['success', 'register']);

  const { t } = useI18n('courier.courierFee');
  const { showMessage } = useMessage();
  const { meta } = unref(router.currentRoute);
  const record = ref<CourierFee>({} as CourierFee);
  const isEdit = ref(false);
  const getTitle = computed(() => ({
    icon: meta.icon || 'ant-design:book-outlined',
    value: record.value.id ? t('编辑收费标准') : t('新增收费标准'),
  }));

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

  const inputFormSchemas: FormSchema[] = [
    {
      label: t('公司名称'),
      field: 'courierInfo',
      component: 'Select',
      componentProps: {},
      slot: 'form-courierInfo',
      required: true,
    },
    {
      label: t('首重价格'),
      field: 'initialWeightPrice',
      component: 'Input',
      componentProps: {
        maxlength: 8,
        disabled: isEdit,
      },
      rules: [
        { required: true },
        { pattern: /^(?:-?\d+|-?\d{1,3}(?:,\d{3})+)?(?:\.\d+)?$/, message: t('请输入一个数值') },
      ],
    },
    {
      label: t('首重结算价格'),
      field: 'initialWeightSettlementPrice',
      component: 'Input',
      componentProps: {
        maxlength: 8,
        disabled: isEdit,
      },
      rules: [
        { required: true },
        { pattern: /^(?:-?\d+|-?\d{1,3}(?:,\d{3})+)?(?:\.\d+)?$/, message: t('请输入一个数值') },
      ],
    },
    {
      label: t('续重价格/kg'),
      field: 'additionalWeightPrice',
      component: 'Input',
      componentProps: {
        maxlength: 8,
        disabled: isEdit,
      },
      rules: [
        { required: true },
        { pattern: /^(?:-?\d+|-?\d{1,3}(?:,\d{3})+)?(?:\.\d+)?$/, message: t('请输入一个数值') },
      ],
    },
    {
      label: t('续重结算价格/kg'),
      field: 'additionalWeightSettlementPrice',
      component: 'Input',
      componentProps: {
        maxlength: 8,
        disabled: isEdit,
      },
      rules: [
        { required: true },
        { pattern: /^(?:-?\d+|-?\d{1,3}(?:,\d{3})+)?(?:\.\d+)?$/, message: t('请输入一个数值') },
      ],
    },
    {
      label: t('区域类型'),
      field: 'regionType',
      component: 'Select',
      componentProps: {
        dictType: 'region_type',
        disabled: isEdit,
      },
      required: true,
    },
    {
      label: t('寄件类型 '),
      field: 'sendType',
      component: 'Select',
      componentProps: {
        dictType: 'send_type',
        disabled: isEdit,
      },
      required: true,
    },

    {
      label: t('适用区域'),
      field: 'applicableRegionArr',
      component: 'Select',
      componentProps: {
        disabled: isEdit,
        api: areaListData,
        immediate: true,
        allowClear: true,
        mode: 'multiple',
        // resultField:'data',
        fieldNames: {
          label: 'areaName',
          value: 'areaCode',
        },
        // maxTagCount: 2,
        optionFilterProp: 'areaName',
      },
      required: true,
    },
  ];

  const [registerForm, { resetFields, setFieldsValue, validate }] = useForm({
    labelWidth: 120,
    schemas: inputFormSchemas,
    baseColProps: { lg: 24, md: 24 },
  });

  const [registerModal, { setModalProps, closeModal }] = useModalInner(async (data) => {
    setModalProps({ loading: true });
    isEdit.value = data.isEdit;
    console.log(data, 'data');

    await resetFields();
    let res;
    if (data.id) {
      const result = await courierFeeForm(data);
      res = result.data || {};
      res.sendType = res.sendType.toString();
      res.applicableRegionArr = res.applicableRegion?.replace(/、/g, ',');
      res.courierInfo = {
        value: res.courierId,
        label: res.courierName,
      };
    }
    record.value = (res || {}) as CourierFee;
    record.value.__t = new Date().getTime();
    setFieldsValue(record.value);
    setModalProps({ loading: false });
  });

  async function handleSubmit() {
    try {
      const data = await validate();
      data.id = record.value.id;
      data.courierId = data.courierInfo?.value;
      data.courierName = data.courierInfo?.label;
      data.applicableRegion = data.applicableRegionArr?.replace(/,/g, '、');
      setModalProps({ confirmLoading: true });
      const params: any = {
        isNewRecord: record.value.isNewRecord,
        id: record.value.id,
      };
      // console.log('submit', params, data, record);
      const res = await courierFeeSave(params, data);
      showMessage(res.msg);
      setTimeout(closeModal);
      emit('success', data);
    } catch (error: any) {
      if (error && error.errorFields) {
        showMessage(t('保存出错'));
      }
      console.log('error', error);
    } finally {
      setModalProps({ confirmLoading: false });
    }
  }
</script>
