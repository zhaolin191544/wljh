<!--
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author liangyaoye
-->
<template>
  <BasicModal
    v-bind="$attrs"
    :showFooter="true"
    :okAuth="'courier:coupon:edit'"
    @register="registerModal"
    @ok="handleSubmit"
    width="40%"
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
<script lang="ts" setup name="ViewsCourierCouponForm">
  import { ref, unref, computed } from 'vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicForm, FormSchema, useForm } from '/@/components/Form';
  import { BasicModal, useModalInner } from '/@/components/Modal';
  import { Coupon, couponSave, couponForm, couponCategoryListData } from '/@/api/courier/coupon';
  import { Courier, courierListData } from '/@/api/courier/courier';
  import { debounce } from 'lodash-es';
  import { Select as ASelect, Spin as ASpin } from 'ant-design-vue';
  import { useDict } from '/@/components/Dict';

  const emit = defineEmits(['success', 'register']);

  const { t } = useI18n('courier.coupon');
  const { showMessage } = useMessage();
  const { meta } = unref(router.currentRoute);
  const record = ref<Coupon>({} as Coupon);

  const getTitle = computed(() => ({
    icon: meta.icon || 'ant-design:book-outlined',
    value: record.value.isNewRecord ? t('新增优惠券') : t('编辑优惠券'),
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

  const categoryName = ref('');
  const unit = ref('元')
  const {initDict, getDictLabel} = useDict()
  initDict(['coupon_calculate_type'])
  const inputFormSchemas: FormSchema[] = [
    {
      label: t('大类名称'),
      field: 'categoryId',
      component: 'Select',
      componentProps: {
        api: couponCategoryListData,
        resultField: 'data.list',
        fieldNames: { value: 'id', label: 'categoryName' },
        labelInValue: true,
        immediate: true,
        onSelect: (e, options) => {
          console.log(e);
          categoryName.value = e.label;
          unit.value = getDictLabel('coupon_calculate_type',options.calculateType);
        },
      },
      required: true,
    },
    {
      label: t('小类名称'),
      field: 'smallCategoryName',
      component: 'Input',
      componentProps: {
        maxlength: 16,
      },
      required: true,
    },
    {
      label: t('券值'),
      field: 'couponValue',
      component: 'Input',
      componentProps: {
        maxlength: 8,
        suffix: unit,
      },
      rules: [
        { required: true },
        { pattern: /^(?:-?\d+|-?\d{1,3}(?:,\d{3})+)?(?:\.\d+)?$/, message: t('请输入一个数值') },
      ],
    },
    {
      label: t('满足金额'),
      field: 'satisfyAmount',
      component: 'Input',
      componentProps: {
        maxlength: 8,
      },
      rules: [
        {required: true},
        { pattern: /^(?:-?\d+|-?\d{1,3}(?:,\d{3})+)?(?:\.\d+)?$/, message: t('请输入一个数值') },
      ],

    },
    {
      label: t('兑换积分'),
      field: 'requiredPoints',
      component: 'Input',
      rules: [
        {required: true},
        { pattern: /^\d+$/, message: t('请输入一个正整数') }
      ],
    },
  ];

  const [registerForm, { resetFields, setFieldsValue, validate }] = useForm({
    labelWidth: 120,
    schemas: inputFormSchemas,
    baseColProps: { lg: 24, md: 24 },
  });

  const [registerModal, { setModalProps, closeModal }] = useModalInner(async (data) => {
    setModalProps({ loading: true });
    await resetFields();
    if (data.id) {
      const res = await couponForm(data);
      // 兼容dict的字符串值
      res.data.sendType += '';

      // res.data.courierId = res.data.courierId.split('、');

      record.value = (res.data || {}) as Coupon;
      record.value.__t = new Date().getTime();
    } else {
      record.value = { isNewRecord: true } as Coupon;
    }
    setFieldsValue(record.value);
    setModalProps({ loading: false });
  });

  async function handleSubmit() {
    try {
      const data = await validate();
      setModalProps({ confirmLoading: true });
      const params: any = {
        categoryName: categoryName.value,
        // courierId: data.courierInfo.map((v) => v.value).join('、'),

        isNewRecord: record.value.isNewRecord,
        id: record.value.id,
        createBy: record.value.createBy,
        updateDate: record.value.updateDate,
        updateBy: record.value.updateBy,
        couponType: '1'
      };
      // console.log('submit', params, data, record);
      const res = await couponSave(Object.assign({}, data, params));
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
</script>
