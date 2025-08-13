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
      <template #provinceSlot="{model}">
          <Select 
            v-model:value="model.province" 
            :options="provinceOptions"
            allow-clear
            @change="handleChengCity(model.province)"
          />

      </template>
      <template #citySlot="{model}">
          <Select 
            v-model:value="model.city" 
            :options="cityOptions"
            @change="handleChengDistrict(model.city)"
            allow-clear
          />
      </template>
      <template #districtSlot="{model}">
          <Select 
            v-model:value="model.district" 
            :options="districtOptions"
            allow-clear
          />
      </template>
    </BasicForm>
    <template #footer>
      <a-button type="default" @click="handleClose">取消</a-button>
      <a-button v-if="op !== 'xq'" type="primary" @click="handleSubmit">确定</a-button>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  export default defineComponent({
    name: 'ViewsCourierStoreManList',
  });
</script>
<script lang="ts" setup>
  import { defineComponent, ref, computed,onMounted } from 'vue';
  import { Upload,UploadChangeParam,Select,SelectOption, Input, FormItem, Space} from 'ant-design-vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicForm, FormSchema, useForm } from '/@/components/Form';
  import { BasicModal, useModalInner } from '/@/components/Modal';
  import { depositorySave, PresentDepository} from '/@/api/courier/present';
  import { areaListData } from '/@/api/sys/area';
  const emit = defineEmits(['success', 'register']);
  const { t } = useI18n('sys.empUser');
  const { showMessage } = useMessage();
  const record = ref<PresentDepository>({} as PresentDepository);
  const getTitle = computed(() => ({
    icon: router.currentRoute.value.meta.icon || 'ant-design:book-outlined',
    value: op.value === 'add'? '新增' : op.value === 'edit'? '编辑' : '详情'
  }));
  const provinceOptions = ref()
  const cityOptions = ref()
  const districtOptions = ref()
  const op = ref<String>('');
  const logoList = ref<any>([]);
  const inputFormSchemas: FormSchema[] = [
    {
      label: t('仓库名称'),
      field: 'name',
      component: 'Input',
      componentProps: {
      },
      required: true,
    },
    {
      label: t('省份'),
      field: 'province',
      component: 'Select',
      componentProps: {
      },
      slot: 'provinceSlot',
      required: true,
    },
    {
      label: t('地市'),
      field: 'city',
      component: 'Select',
      componentProps: {
      },
      slot: 'citySlot',
      required: true,
    },
    {
      label: t('区/县'),
      field: 'district',
      component: 'Select',
      componentProps: {
      },
      slot: 'districtSlot',
      required: true,
    },
    {
      label: t('详细地址'),
      field: 'address',
      component: 'Input',
      componentProps: {
        placeholder: '请输入详细地址',
        allowClear: true,
        maxlength: 100,
      },
      colProps: { lg: 24, md: 24 },
      required: true
    },
    {
      label: t('管理员'),
      field: 'senderName',
      component: 'Input',
      componentProps: {
        placeholder: '请输入管理员',
        allowClear: true,
        maxlength: 100,
      },
      required: true
    },
    {
      label: t('管理员电话'),
      field: 'senderPhone',
      component: 'Input',
      componentProps: {
        placeholder: '请输入管理员电话',
        allowClear: true,
        maxlength: 100,
      },
      required: true
    },
  ];

  // function handleEmployeeOfficeDelete(record: Recordable) {
  //   employeeOfficeTable.deleteTableDataRecord(record);
  // }
  const [registerForm, { resetFields, setFieldsValue, getFieldsValue, validate }] = useForm({
    schemas: inputFormSchemas,
    baseColProps: { lg: 12, md: 12 },
    labelWidth: 120
  });
  const [registerDrawer, { setModalProps, closeModal }] = useModalInner(async (data) => {
    await resetFields();
    op.value = data.op || 'add';
    logoList.value=[]
    setModalProps({ loading: true });
    if(data.record) {
      console.log(3344,data.record)
      record.value = (data.record || {}) as PresentDepository;
      handleChengCity(data.record.province)
      handleChengDistrict(data.record.city)
      setFieldsValue(record.value);
      setModalProps({ loading: false });
    } else {
      record.value = (data.record || {}) as PresentDepository;
      setModalProps({ loading: false });
    }
  });
  async function handleSubmit() {
    try {
      const data = await validate();
      setModalProps({ confirmLoading: true });
      data.id = record.value.id ? record.value.id : '';
      const res = await depositorySave(data);
      showMessage(res?.msg);
      setTimeout(closeModal);
      emit('success', data);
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
  // 获取城市
  async function handleChengCity(code) {
    let record =  getFieldsValue()
    record.city = null
    record.district = null
    setFieldsValue(record);
    let res:any = await areaListData({parentCode: code})
    cityOptions.value = res? res.map(item => {
      return {
        value: item.areaCode,
        label: item.areaName
      }
    }) : []
  }
    // 获取区/县
  async function handleChengDistrict(code) {
    let record =  getFieldsValue()
    record.district = null
    setFieldsValue(record);
    let res:any = await areaListData({parentCode: code})
    districtOptions.value = res? res.map(item => {
      return {
        value: item.areaCode,
        label: item.areaName
      }
    }) : []
  }
   onMounted(async () => {
    let res:any  = await areaListData()
    provinceOptions.value = res? res.map(item => {
      return {
        value: item.areaCode,
        label: item.areaName
      }
    }) : []
  });
</script>
<style lang="less" scoped>  
::v-deep .ant-upload-picture-card-wrapper {
  width: 140px;
}
.tips {
  color: #ccc;
  margin-top: 24px;
  width: 300px;
}
.product_item{
  width: 50%;
  margin-bottom: 20px !important;
}
.product_style{
  margin-bottom: 0px !important;
}
:deep(.product_item .ant-form-item-label){
  width: 100px !important;
}
 </style>