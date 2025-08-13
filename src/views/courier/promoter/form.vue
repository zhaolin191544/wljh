<!--
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author liangyaoye
-->
<template>
  <BasicModal
    v-bind="$attrs"
    :showFooter="true"
    @register="registerModal"
    @ok="handleSubmit"
    width="60%"
  >
    <template #title>
      <Icon :icon="getTitle.icon" class="m-1 pr-1" />
      <span> {{ getTitle.value }} </span>
    </template>
    <BasicForm @register="registerForm">
      <template #sysUserCode="{ model }">
        <a-select
          v-model:value="model.sysUserCode"
          :disabled="isEdit"
          placeholder="请选择客户名称"
          style="width: 100%"
          :filter-option="false"
          :not-found-content="fetching ? undefined : null"
          :options="courierData"
          :field-names="{ value: 'sysUserCode', label: 'realName' }"
          @change="handleChange"
          show-search
          @search="fetchCourierList"
        >
          <template v-if="fetching" #notFoundContent>
            <a-spin size="small" />
          </template>
        </a-select>
      </template>

      <template #courierId="{ model }">
        <a-select
          v-model:value="model.courierId"
          :disabled="isEdit"
          placeholder="请选择快递公司"
          style="width: 100%"
          :filter-option="false"
          :not-found-content="fetching ? undefined : null"
          :options="fastList"
          :field-names="{ value: 'id', label: 'courierName' }"
       
          show-search
          @search="getCourierList"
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
  import { ref, unref, computed,onMounted } from 'vue';
  import { Select as ASelect, Spin as ASpin } from 'ant-design-vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicForm, FormSchema, useForm } from '/@/components/Form';
  import { BasicModal, useModalInner } from '/@/components/Modal';
  import { SavaContractCustomerFee,addPromoter,getUserList,getContractCustomerFeeDetail,findAddPromoterList } from '/@/api/courier/contractedClient';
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
    value: record.value.id ? t('编辑推广员') : t('新增推广员'),
  }));


  // 选择快递公司逻辑
  let lastFetchId = 0;
  const fetching = ref(false);
  const courierData = ref<Courier[]>([]);
  const fastList = ref<Courier[]>([]);
  const fetchCourierList = debounce((value) => {
    findAddPromoterList({ realName: value, authenticationStatus:'1'}).then((res) => {  
      courierData.value = res.data|| []

    });
  }, 300);
  const getCourierList = debounce((value) => {
    console.log('fetching courier', value);
    lastFetchId += 1;
    const fetchId = lastFetchId;
    fastList.value = [];
    fetching.value = true;
    courierListData({ courierName: value }).then((res) => {
      if (fetchId !== lastFetchId) {
        // for fetch callback order
        return;
      }
      fastList.value = res.data?.list || [];
      fetching.value = false;
    });
  }, 300);
  onMounted(()=>{
    fetchCourierList('');
    getCourierList("")
    
  })
  const inputFormSchemas: FormSchema[] = [
    {
      label: t('推广员名称'),
      field: 'sysUserCode',
      component: 'Select',
      componentProps: {},
      slot: 'sysUserCode',
      required: true,
    },
    {
      label: t('手机号码'),
      field: 'phoneNumber',
      component: 'Input',
      componentProps: {
        disabled:true
      },
      required: true,
    },
    // {
    //   label: t('快递公司'),
    //   field: 'courierId',
    //   component: 'Select',
    //   componentProps: {},
    //   slot: 'courierId',
    //   required: true,
    // },
    // {
    //   label: t('首重价格'),
    //   field: 'initialWeightPrice',
    //   component: 'Input',
    //   componentProps: {
    //     maxlength: 8,
    //     disabled: isEdit,
    //   },
    //   rules: [
    //     { required: true },
    //     { pattern: /^(?:-?\d+|-?\d{1,3}(?:,\d{3})+)?(?:\.\d+)?$/, message: t('请输入一个数值') },
    //   ],
    // },
    // {
    //   label: t('首重结算价格'),
    //   field: 'initialWeightSettlementPrice',
    //   component: 'Input',
    //   componentProps: {
    //     maxlength: 8,
    //     disabled: isEdit,
    //   },
    //   rules: [
    //     { required: true },
    //     { pattern: /^(?:-?\d+|-?\d{1,3}(?:,\d{3})+)?(?:\.\d+)?$/, message: t('请输入一个数值') },
    //   ],
    // },
    // {
    //   label: t('续重价格/kg'),
    //   field: 'additionalWeightPrice',
    //   component: 'Input',
    //   componentProps: {
    //     maxlength: 8,
    //     disabled: isEdit,
    //   },
    //   rules: [
    //     { required: true },
    //     { pattern: /^(?:-?\d+|-?\d{1,3}(?:,\d{3})+)?(?:\.\d+)?$/, message: t('请输入一个数值') },
    //   ],
    // },
    // {
    //   label: t('续重结算价格/kg'),
    //   field: 'additionalWeightSettlementPrice',
    //   component: 'Input',
    //   componentProps: {
    //     maxlength: 8,
    //     disabled: isEdit,
    //   },
    //   rules: [
    //     { required: true },
    //     { pattern: /^(?:-?\d+|-?\d{1,3}(?:,\d{3})+)?(?:\.\d+)?$/, message: t('请输入一个数值') },
    //   ],
    // },
    // {
    //   label: t('区域类型'),
    //   field: 'regionType',
    //   component: 'Select',
    //   componentProps: {
    //     dictType: 'region_type',
    //     disabled: isEdit,
    //   },
    //   required: true,
    // },
    // {
    //   label: t('寄件类型 '),
    //   field: 'sendType',
    //   component: 'Select',
    //   componentProps: {
    //     dictType: 'send_type',
    //     disabled: isEdit,
    //   },
    //   required: true,
    // },

    // {
    //   label: t('适用区域'),
    //   field: 'applicableRegionArr',
    //   component: 'Select',
    //   componentProps: {
    //     disabled: isEdit,
    //     api: areaListData,
    //     immediate: true,
    //     allowClear: true,
    //     mode: 'multiple',
    //     // resultField:'data',
    //     fieldNames: {
    //       label: 'areaName',
    //       value: 'areaCode',
    //     },
    //     // maxTagCount: 2,
    //     optionFilterProp: 'areaName',
    //   },
    //   required: true,
    // },
  ];

  const [registerForm, { resetFields, setFieldsValue, validate }] = useForm({
    labelWidth: 150,
    schemas: inputFormSchemas,
    baseColProps: { lg: 12, md: 12 },
  });

  const [registerModal, { setModalProps, closeModal }] = useModalInner(async (data) => {
    setModalProps({ loading: true });
    isEdit.value = data.isEdit;
    console.log(data, 'data');

    await resetFields();
    let res;
    if (data.id) {
      const result = await getContractCustomerFeeDetail({id:data.id});
      
      
      res = result.data || {};
      res.sendType = res.sendType.toString();
      res.regionType = res.regionType.toString();
      
      res.applicableRegionArr = res.applicableRegion?.replace(/、/g, ',');
      // res.courierInfo = {
      //   value: res.userCode,
      //   label: res.realName,
      // };
      console.log(res,'result');
    }
    record.value = (res || {}) as CourierFee;
    record.value.__t = new Date().getTime();
    setFieldsValue(record.value);
   
    setModalProps({ loading: false });
  });

  const handleChange=(value,item)=>{
    const data={
      sysUserCode:value,
      phoneNumber:item.phoneNumber,

    }
    setFieldsValue(data)
    console.log(value,item,'1111');
    
  }
  async function handleSubmit() {
    try {
      const data = await validate();

      data.id = record.value.id;
      // data.courierId = data.courierInfo?.value;
      // data.courierName = data.courierInfo?.label;
      data.applicableRegion = data.applicableRegionArr?.replace(/,/g, '、');
      setModalProps({ confirmLoading: true });
      const params: any = {
        isNewRecord: record.value.isNewRecord,
        id: record.value.id,
      };
      // console.log('submit', params, data, record);
      const res = await addPromoter(data);
      showMessage("保存成功");
      fetchCourierList('');
      setTimeout(closeModal);
      emit('success', data);
    } catch (error: any) {
      if (error && error.errorFields) {
        showMessage(t('请填写完整的信息!'));
      }
      console.log('error', error);
    } finally {
      setModalProps({ confirmLoading: false });
    }
  }
</script>
