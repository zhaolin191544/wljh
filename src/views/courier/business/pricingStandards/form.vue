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
    :ok-button-props="onButtonProps"
  >
    <template #title>
      <Icon :icon="getTitle.icon" class="m-1 pr-1" />
      <span> {{ getTitle.value }} </span>
    </template>
    <BasicForm @register="registerForm">
      <template #userCode="{ model }">
        <a-select
          v-model:value="model.userCode"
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
          @change="searchTheSameCourierFee"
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
  import { ref, unref, computed, onMounted } from 'vue';
  import { Select as ASelect, Spin as ASpin } from 'ant-design-vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicForm, FormSchema, useForm } from '/@/components/Form';
  import { BasicModal, useModalInner } from '/@/components/Modal';
  import {
    SavaContractCustomerFee,
    getUserList,
    getContractCustomerFeeDetail,
  } from '/@/api/courier/contractedClient';

  import { SavaCourierProductType,getOfficeListByName,getCompanyFeeDetail,courierProductType } from '/@/api/courier/PricingStandards'
  import { getTheSameCourierFee } from '/@/api/courier/courierFee';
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
    value: isEdit.value ? t('详情') : record.value.id && !isEdit.value ? '编辑' : '新增',
  }));

  const onButtonProps = computed(() => ({
    style: isEdit.value ? { display: 'none' } : {},
  }));
  // 选择快递公司逻辑
  let lastFetchId = 0;
  const fetching = ref(false);
  const courierData = ref<Courier[]>([]);
  const fastList = ref<Courier[]>([]);
  const courierdataList=ref([])
  const fetchCourierList = debounce((value) => {
    getUserList({ realName: value }).then((res) => {
      courierData.value = res.data || [];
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
  const officeList=ref([])
  const getofficeList=async()=>{
    try {
      const res=await getOfficeListByName()
      officeList.value=res.data.map(item=>({
        label:item.officeName,
        value:item.officeCode
      }))
      console.log(res,'66666');
      
    } catch (error) {
      
    }
  }
  // 根据输入的快递公司、区域类型、寄件类型、适用区域匹配首重结算价格和续重结算价格
  // const searchTheSameCourierFee = async (modules) => {
  //   const { courierId, applicableRegionArr, sendType, regionType } = modules;
  //   const fieldsValue = JSON.parse(JSON.stringify(getFieldsValue()));

  //   const setVal = (data) => {
  //     console.log('data', data);
  //     setFieldsValue({
  //       ...fieldsValue,
  //       initialWeightSettlementPrice:
  //         data.hasOwnProperty('initialWeightSettlementPrice') &&
  //         `${data.initialWeightSettlementPrice}`,
  //       additionalWeightSettlementPrice:
  //         data.hasOwnProperty('additionalWeightSettlementPrice') &&
  //         `${data.additionalWeightSettlementPrice}`,
  //     });
  //   };

  //   if (courierId && applicableRegionArr && sendType && regionType) {
  //     const applicableRegion = applicableRegionArr.split(',').join('、');
  //     const data = await getTheSameCourierFee({
  //       courierId,
  //       applicableRegion,
  //       sendType,
  //       regionType,
  //     });
  //     data.data ? setVal(data.data) : setVal({});
  //   } else {
  //     setVal({});
  //   }
  // };
  const searchTheSameCourierFee=async(e)=>{
    const res=await courierProductType({courierId:e})
      console.log(res,'getUserList');
      courierdataList.value=res.data.map(item=>({
        label:item.productName,
        value:item.productType
      }))
    console.log(e,'999999');
    
  }

  const inputFormSchemas: FormSchema[] = [
    {
      label: t('企业名称'),
      field: 'officeCode',
      component: 'Select',
      componentProps: {
        options:officeList,
        disabled: isEdit,
      },

      required: true,
    },

    {
      label: t('快递公司'),
      field: 'courierId',
      component: 'Select',
      componentProps: {},
      slot: 'courierId',
      required: true,
    },
    {
      label: t('寄件类型'),
      field: 'companySendType',
      component: 'Select',
      componentProps: {
        dictType:'company_send_type',
        disabled: isEdit,
      },

      required: true,
    },
    {
      label: t('快递类型'),
      field: 'productType',
      component: 'Select',
      componentProps: {
        options:courierdataList,
        disabled: isEdit,
      },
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
      label: t('区域类型'),
      field: 'regionType',
      component: 'Select',
      componentProps: ({ formModel }) => ({
        dictType: 'region_type',
        disabled: isEdit,
        // onChange() {
        //   searchTheSameCourierFee(formModel);
        // },
      }),
      required: true,
    },


    {
      label: t('适用区域'),
      field: 'applicableRegionArr',
      component: 'Select',
      componentProps: ({ formModel }) => ({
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
        // onChange() {
        //   searchTheSameCourierFee(formModel);
        // },
        // maxTagCount: 2,
        optionFilterProp: 'areaName',
      }),
      required: true,
    },
  ];
  
  const [registerForm, { resetFields, setFieldsValue, validate, getFieldsValue }] = useForm({
    labelWidth: 150,
    schemas: inputFormSchemas,
    baseColProps: { lg: 12, md: 12 },
  });

  const [registerModal, { setModalProps, closeModal }] = useModalInner(async (data) => {
    setModalProps({ loading: true });
    isEdit.value = data.isEdit;
    console.log(data, 'data');
    courierdataList.value= data.courierdataList
    await resetFields();
    let res;
    if (data.id) {
      const result = await getCompanyFeeDetail({ id: data.id });

      res = result.data || {};
      searchTheSameCourierFee(res.courierId)
      res.companySendType=res.companySendType.toString()
      res.sendType =  res.hasOwnProperty('sendType') && res.sendType.toString();
      res.regionType = res.hasOwnProperty('regionType') && res.regionType.toString();

      res.initialWeightSettlementPrice =
        res.hasOwnProperty('initialWeightSettlementPrice') &&
        res.initialWeightSettlementPrice.toString();
      res.additionalWeightSettlementPrice =
        res.hasOwnProperty('additionalWeightSettlementPrice') &&
        res.additionalWeightSettlementPrice.toString();

      res.applicableRegionArr = res.applicableRegion?.replace(/、/g, ',');
      // res.courierInfo = {
      //   value: res.userCode,
      //   label: res.realName,
      // };
      console.log(res, 'result');
    }
    record.value = (res || {}) as CourierFee;
    record.value.__t = new Date().getTime();
    setFieldsValue(record.value);
    setModalProps({ loading: false });
  });

  const handleChange = (value, item) => {
    const data = {
      userCode: value,
      phoneNumber: item.phoneNumber,
    };
    setFieldsValue(data);
    console.log(value, item, '1111');
  };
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
      const res = await SavaCourierProductType(data);

      showMessage(res.msg);
      if (res.code == '500') return;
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

  onMounted(() => {
    fetchCourierList('');
    getCourierList('');
    getofficeList()
  });
</script>
