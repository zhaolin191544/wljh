<!--
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author liangyaoye
-->
<template>
  <BasicModal
    v-bind="$attrs"
    :showFooter="true"
    :okAuth="'courier:discountPackage:edit'"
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
          v-model:value="model.courierId"
          placeholder="请选择快递公司"
          style="width: 100%"
          :filter-option="false"
          :not-found-content="fetching ? undefined : null"
          :options="courierData"
          :field-names="{ value: 'id', label: 'courierName' }"
          show-search
          mode="multiple"
          @search="fetchCourierList"
          @select="handleSelectCourier($event, model)"
          @deselect="handleDeSelectCourier($event, model)"
        >
          <!-- label-in-value -->
          <template v-if="fetching" #notFoundContent>
            <a-spin size="small" />
          </template>
        </a-select>
      </template>
    </BasicForm>
  </BasicModal>
</template>
<script lang="ts" setup name="ViewsCourierDiscountPackageForm">
  import { ref, unref, computed } from 'vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicForm, FormSchema, useForm } from '/@/components/Form';
  import { BasicModal, useModalInner } from '/@/components/Modal';
  import {
    DiscountPackage,
    discountPackageSave,
    discountPackageForm,
    couponCategoryListData,
  } from '/@/api/courier/coupon';
  import { Courier, courierListData } from '/@/api/courier/courier';
  import { debounce } from 'lodash-es';
  import { Select as ASelect, Spin as ASpin } from 'ant-design-vue';

  const emit = defineEmits(['success', 'register']);

  const { t } = useI18n('courier.discountPackage');
  const { showMessage } = useMessage();
  const { meta } = unref(router.currentRoute);
  const record = ref<DiscountPackage>({} as DiscountPackage);

  const getTitle = computed(() => ({
    icon: meta.icon || 'ant-design:book-outlined',
    value: record.value.isNewRecord ? t('新增寄件套餐') : t('编辑寄件套餐'),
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
      courierData.value.unshift({ courierName: '全部', id: '-1' } as Courier);
      fetching.value = false;
    });
  }, 300);
  fetchCourierList('');

  const inputFormSchemas: FormSchema[] = [
    {
      label: t('套餐名称'),
      field: 'packageName',
      component: 'Input',
      componentProps: {
        maxlength: 16,
      },
      required: true,
      colProps: { span: 24 },
    },
    {
      label: t('优惠券类别1'),
      field: 'category1Id',
      component: 'Select',
      componentProps: {
        api: couponCategoryListData,
        resultField: 'data.list',
        fieldNames: { value: 'id', label: 'categoryName' },
        labelInValue: true,
        immediate: true,
        // onSelect: (e) => {
        //   console.log(e);
        //   categoryName.value = e.label;
        // },
      },
      required: true,
      colProps: { span: 12 },
    },
    {
      label: t('优惠券类别2'),
      field: 'category2Id',
      component: 'Select',
      componentProps: {
        api: couponCategoryListData,
        resultField: 'data.list',
        fieldNames: { value: 'id', label: 'categoryName' },
        labelInValue: true,
        immediate: true,
        // onSelect: (e) => {
        //   console.log(e);
        //   categoryName.value = e.label;
        // },
      },
      colProps: { span: 12 },
    },
    {
      label: t('券值1'),
      field: 'couponValue1',
      component: 'Input',
      componentProps: {
        maxlength: 8,
        suffix: '元',
      },
      rules: [
        { required: true },
        { pattern: /^(?:-?\d+|-?\d{1,3}(?:,\d{3})+)?(?:\.\d+)?$/, message: t('请输入一个数值') },
      ],
      colProps: { span: 12 },
    },
    {
      label: t('券值2'),
      field: 'couponValue2',
      component: 'Input',
      componentProps: {
        maxlength: 8,
        suffix: '元',
      },
      rules: [
        { pattern: /^(?:-?\d+|-?\d{1,3}(?:,\d{3})+)?(?:\.\d+)?$/, message: t('请输入一个数值') },
      ],
      colProps: { span: 12 },
    },
    {
      label: t('满足金额1'),
      field: 'satisfyAmount1',
      component: 'Input',
      componentProps: {
        maxlength: 8,
        suffix: '元',
      },
      rules: [
        { pattern: /^(?:-?\d+|-?\d{1,3}(?:,\d{3})+)?(?:\.\d+)?$/, message: t('请输入一个数值') },
      ],
      colProps: { span: 12 },
    },
    {
      label: t('满足金额2'),
      field: 'satisfyAmount2',
      component: 'Input',
      componentProps: {
        maxlength: 8,
        suffix: '元',
      },
      rules: [
        { pattern: /^(?:-?\d+|-?\d{1,3}(?:,\d{3})+)?(?:\.\d+)?$/, message: t('请输入一个数值') },
      ],
      colProps: { span: 12 },
    },
    {
      label: t('张数1'),
      field: 'number1',
      component: 'Input',
      rules: [{ required: true }, { pattern: /^\d+$/, message: t('请输入一个正整数') }],
      colProps: { span: 12 },
    },
    {
      label: t('张数2'),
      field: 'number2',
      component: 'Input',
      rules: [{ pattern: /^\d+$/, message: t('请输入一个正整数') }],
      colProps: { span: 12 },
    },
    {
      label: t('适用寄件方式'),
      field: 'sendType',
      component: 'Select',
      componentProps: {
        dictType: 'send_type_coupon',
      },
      required: true,
      colProps: { span: 12 },
    },
    {
      label: t('适用快递公司'),
      field: 'courierId',
      component: 'Input',
      slot: 'form-courierInfo',
      required: true,
      colProps: { span: 12 },
    },
    {
      label: t('原价'),
      field: 'originalPrice',
      component: 'Input',
      componentProps: {
        maxlength: 8,
      },
      rules: [
        { required: true },
        { pattern: /^(?:-?\d+|-?\d{1,3}(?:,\d{3})+)?(?:\.\d+)?$/, message: t('请输入一个数值') },
      ],
      colProps: { span: 12 },
    },
    {
      label: t('折扣价'),
      field: 'discountedPrice',
      component: 'Input',
      componentProps: {
        maxlength: 8,
      },
      rules: [
        { required: true },
        { pattern: /^(?:-?\d+|-?\d{1,3}(?:,\d{3})+)?(?:\.\d+)?$/, message: t('请输入一个数值') },
      ],
      colProps: { span: 12 },
    },
  ];

  const [registerForm, { resetFields, setFieldsValue, validate }] = useForm({
    labelWidth: 120,
    schemas: inputFormSchemas,
    // baseColProps: { lg: 12, md: 24 },
  });

  const [registerModal, { setModalProps, closeModal }] = useModalInner(async (data) => {
    setModalProps({ loading: true });
    await resetFields();
    if (data.id) {
      const res = await discountPackageForm(data);
      // 兼容dict的字符串值
      res.data.sendType += '';

      res.data.courierId = res.data.courierId.split('、');

      record.value = (res.data || {}) as DiscountPackage;
      record.value.__t = new Date().getTime();
    } else {
      record.value = { isNewRecord: true } as DiscountPackage;
    }
    setFieldsValue(record.value);
    setModalProps({ loading: false });
  });

  async function handleSubmit() {
    try {
      const data = await validate();
      setModalProps({ confirmLoading: true });
      const params: any = {
        isNewRecord: record.value.isNewRecord,
        id: record.value.id,

        courierId: data.courierId.join('、'),
      };
      // console.log('submit', params, data, record);
      const res = await discountPackageSave(Object.assign({}, data, params));
      showMessage(res.msg);
      setTimeout(closeModal);
      emit('success', data);
    } catch (error: any) {
      if (error && error.errorFields) {
        showMessage('请检查表单内容是否正确填写');
      }
      console.log('error', error);
    } finally {
      setModalProps({ confirmLoading: false });
    }
  }

  function handleSelectCourier(e, model) {
    console.log(e, model);
    if (e === '-1') {
      model.courierId = ['-1'];
      courierData.value.forEach((v, i) => {
        if (i > 0) {
          v.disabled = true;
        }
      });
    } else {
      courierData.value[0].disabled = true;
    }
  }
  function handleDeSelectCourier(e, model) {
    console.log(e, model);
    if (!model.courierId?.length) {
      courierData.value.forEach((v) => {
        v.disabled = false;
      });
    }
  }
</script>
