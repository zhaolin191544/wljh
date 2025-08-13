<!--
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author liangyaoye
-->
<template>
  <BasicModal
    v-bind="$attrs"
    :showFooter="true"
    :okAuth="'courier:couponCategory:edit'"
    @register="registerModal"
    @ok="handleSubmit"
    width="60%"
  >
    <template #title>
      <Icon :icon="getTitle.icon" class="m-1 pr-1" />
      <span> {{ getTitle.value }} </span>
    </template>
    <BasicForm @register="registerForm" />
  </BasicModal>
</template>
<script lang="ts" setup name="ViewsCourierCouponCategoryForm">
  import { ref, unref, computed } from 'vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicForm, FormSchema, useForm } from '/@/components/Form';
  import { BasicModal, useModalInner } from '/@/components/Modal';
  import { CouponCategory, couponCategorySave, couponCategoryForm } from '/@/api/courier/coupon';

  const emit = defineEmits(['success', 'register']);

  const { t } = useI18n('courier.couponCategory');
  const { showMessage } = useMessage();
  const { meta } = unref(router.currentRoute);
  const record = ref<CouponCategory>({} as CouponCategory);

  const getTitle = computed(() => ({
    icon: meta.icon || 'ant-design:book-outlined',
    value: record.value.isNewRecord ? t('新增优惠券类别') : t('编辑优惠券类别'),
  }));

  const inputFormSchemas: FormSchema[] = [
    {
      label: t('类别名称'),
      field: 'categoryName',
      component: 'Input',
      componentProps: {
        maxlength: 16,
      },
      required: true,
    },
  ];

  const [registerForm, { resetFields, setFieldsValue, validate }] = useForm({
    labelWidth: 120,
    schemas: inputFormSchemas,
    baseColProps: { lg: 12, md: 24 },
  });

  const [registerModal, { setModalProps, closeModal }] = useModalInner(async (data) => {
    setModalProps({ loading: true });
    await resetFields();
    if (data.id) {
      const res = await couponCategoryForm(data);
      record.value = (res.data || {}) as CouponCategory;
      record.value.__t = new Date().getTime();
    } else {
      record.value = { isNewRecord: true } as CouponCategory;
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
        status: record.value.status,
        createDate: record.value.createDate,
        createBy: record.value.createBy,
        updateDate: record.value.updateDate,
        updateBy: record.value.updateBy,
      };
      // console.log('submit', params, data, record);
      const res = await couponCategorySave(params, Object.assign({}, params, data));
      showMessage(res.msg);
      setTimeout(closeModal);
      emit('success', data);
    } catch (error: any) {
      if (error && error.errorFields) {
        showMessage(t('请检查表单填写情况'));
      }
      console.log('error', error);
    } finally {
      setModalProps({ confirmLoading: false });
    }
  }
</script>
