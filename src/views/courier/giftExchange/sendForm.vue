<!--
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author ThinkGem
-->
<template>
  <BasicModal
    v-bind="$attrs"
    :showFooter="true"
    @register="registerDrawer"
    width="50%"
  >
    <template #title>
      <Icon :icon="getTitle.icon" class="pr-1 m-1" />
      <span> {{ getTitle.value }} </span>
    </template>
    <BasicForm @register="registerForm">
      <template #depositoryIdSlot="{model}">
        <Select 
          placeholder="请选择"
          v-model:value="model.depositoryId"
           allowClear
           :options="depositoryOptions"
           style="width: 336px;"
           @change="handleSelectCity(model.depositoryId)"
          />
      </template>
      <template #courierCodeSlot="{model}">
        <Select 
          placeholder="请选择"
          v-model:value="model.courierCode"
           allowClear
          :options="expressList"
           style="width: 336px;"
          />
      </template>
      <template #paymentTypeSlot="{model}">
        <Select 
          placeholder="请选择"
          v-model:value="model.paymentType"
           allowClear
           style="width: 336px;"
          >
          <SelectOption value="1">寄付</SelectOption>
          <SelectOption value="2">到付</SelectOption>
          <SelectOption value="3">协议结算</SelectOption>
        </Select>
      </template>
    </BasicForm>
    <template #footer>
      <a-button type="default" @click="handleClose">取消</a-button>
      <a-button type="primary" @click="handleSubmit">确定</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  export default defineComponent({
    name: 'ViewsSysEmpUserForm',
  });
</script>
<script lang="ts" setup>
  import { defineComponent, ref, computed,onMounted } from 'vue';
  import { Upload,UploadChangeParam,Select,SelectOption} from 'ant-design-vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicForm, FormSchema, useForm } from '/@/components/Form';
  import { BasicModal, useModalInner } from '/@/components/Modal';
  import { saveOrderId, depositoryList, listOrderPage } from '/@/api/courier/order';
  const emit = defineEmits(['success', 'register']);
  const { t } = useI18n('sys.empUser');
  const { showMessage } = useMessage();
  const record = ref<any>({});
  const depositoryOptions = ref<any>();
  const expressList = ref<any>();
  const senderProvince = ref<any>();
  const senderCity = ref<any>();
  const senderDistrict = ref<any>();
  const getTitle = computed(() => ({
    icon: router.currentRoute.value.meta.icon || 'ant-design:book-outlined',
    value: '发货'
  }));
  const inputFormSchemas: FormSchema[] = [
      {
        label: t('寄件仓库'),
        field: 'depositoryId',
        component: 'Select',
        required: true,
        slot: 'depositoryIdSlot'
      },
      {
        label: t('寄件人'),
        field: 'senderName',
        component: 'Input',
        required: true,
      },
      {
        label: t('寄件电话'),
        field: 'senderPhone',
        component: 'Input',
        required: true,
      },
      {
        label: t('寄件地址'),
        field: 'senderAddress',
        component: 'Input',
        required: true,
      },
      {
        label: t('收件人'),
        field: 'receiverName',
        component: 'Input',
        required: true,
      },
      {
        label: t('收件电话'),
        field: 'receiverPhone',
        component: 'Input',
        required: true,
      },
      {
        label: t('收件地址'),
        field: 'receiverAddress',
        component: 'Input',
        required: true,
      },
      {
        label: t('物品信息'),
        field: 'stuffCategory',
        component: 'Input',
        required: true,
      },
      {
        label: t('快递公司'),
        field: 'courierCode',
        component: 'Select',
        required: true,
        slot: 'courierCodeSlot'
      },
      {
        label: t('付款方式'),
        field: 'paymentType',
        component: 'Select',
        required: true,
        slot: 'paymentTypeSlot'
      }
  ];

  // function handleEmployeeOfficeDelete(record: Recordable) {
  //   employeeOfficeTable.deleteTableDataRecord(record);
  // }
  const [registerForm, { resetFields, getFieldsValue, setFieldsValue,validate }] = useForm({
    schemas: inputFormSchemas,
    baseColProps: { lg: 12, md: 12 },
    labelWidth: 120
  });
  const [registerDrawer, { setModalProps, closeModal }] = useModalInner(async (data) => {
    await resetFields();
    console.log(999,data)
    record.value = data
    setFieldsValue(data);
  });
  async function handleSubmit() {
    try {
      const data = await validate();
      setModalProps({ confirmLoading: true });
      data.exchangeOrderId = record.value.id;
      data.receiverProvince = record.value.receiverProvince
      data.receiverCity = record.value.receiverCity
      data.receiverDistrict = record.value.receiverDistrict
      data.senderProvince = senderProvince.value
      data.senderCity = senderCity.value
      data.senderDistrict = senderDistrict.value
      const res = await saveOrderId(data);
      showMessage(res?.msg);
      if(res?.code === '200') {
        setTimeout(closeModal);
        emit('success', data);
      }
    } catch (error: any) {
      if (error && error.errorFields) {
        showMessage(t('您填写的信息有误，请根据提示修正。'));
      }
      console.log('error', error);
    } finally {
      setModalProps({ confirmLoading: false });
    }
  }
  const handleClose = () => {
    setTimeout(closeModal);
  }
  // 寄件地址
  const handleSelectCity = (depositoryId) => { 
    for(let i=0; i<depositoryOptions.value.length; i++) {
      if(depositoryOptions.value[i].value === depositoryId) {
        senderProvince.value = depositoryOptions.value[i].senderProvince 
        senderCity.value = depositoryOptions.value[i].senderCity 
        senderDistrict.value = depositoryOptions.value[i].senderDistrict
        let sendAddress = getFieldsValue()
        sendAddress.senderAddress = depositoryOptions.value[i].senderAddress
        sendAddress.senderPhone = depositoryOptions.value[i].senderPhone
        sendAddress.senderName = depositoryOptions.value[i].senderName 
        setFieldsValue(sendAddress)
      }
    }
  }
   onMounted(async () => {
    let resD = await depositoryList()
    depositoryOptions.value = resD? resD?.data?.map(item => {
      return {
        value: item.id,
        label: item.name,
        senderProvince: item.provinceName,
        senderCity: item.cityName,
        senderDistrict: item.districtName,
        senderName: item.senderName,
        senderPhone: item.senderPhone,
        senderAddress: item.address,
      }
    }) : []
    let resO = await listOrderPage()
    expressList.value = resO? resO?.data?.map(item => {
      return {
        value: item.courierCode,
        label: item.courierName
      }
    }) : []
  });
</script>
<style scoped>  
::v-deep .ant-upload-picture-card-wrapper {
  width: 140px;
}

.tips {
  color: #ccc;
  margin-top: 24px;
  width: 300px;
}
 </style>