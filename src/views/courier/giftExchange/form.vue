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
    width="40%"
  >
    <template #title>
      <Icon :icon="getTitle.icon" class="pr-1 m-1" />
      <span> {{ getTitle.value }} </span>
    </template>
    <BasicForm @register="registerForm">
      <template #uploadSlot="data">
        <div class="flex">
          <img :src="ctxAdminPath+postUrl+imgId" class="app-loading-logo" alt="Logo" style="width:120px;height:120px" />
        </div>
      </template>
    </BasicForm>
    <template #footer>
      <a-button type="default" @click="handleClose">取消</a-button>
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
  import { PlusOutlined, LoadingOutlined } from '@ant-design/icons-vue'; 
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useGlobSetting } from '/@/hooks/setting';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicForm, FormSchema, useForm } from '/@/components/Form';
  import { BasicModal, useModalInner } from '/@/components/Modal';
  import { number } from 'vue-types';
  const emit = defineEmits(['success', 'register']);
  const { t } = useI18n('sys.empUser');
  const { showMessage } = useMessage();
  const { ctxAdminPath } = useGlobSetting();
  const record = ref<any>({});
  const getTitle = computed(() => ({
    icon: router.currentRoute.value.meta.icon || 'ant-design:book-outlined',
    value: '详情'
  }));
  const logoList = ref<any>([]);
  const postUrl = ref('/courier/file/inline/')
  const imgId = ref()
  const inputFormSchemas: FormSchema[] = [
      {
        label: t('下单时间'),
        field: 'createDate',
        component: 'Input',
      },
      {
        label: t('订单号'),
        field: 'id',
        component: 'Input',
      },
      {
        label: t('礼品名称'),
        field: 'productName',
        component: 'Input',
      },
      {
        label: t('礼品图片'),
        field: 'exchangeGoods.picId',
        component: 'Input',
        slot: 'uploadSlot'
      },
      {
        label: t('数量'),
        field: 'num',
        component: 'Input',
      },
      {
        label: t('收件人姓名'),
        field: 'receiverName',
        component: 'Input',
      },
      {
        label: t('收件人号码'),
        field: 'receiverPhone',
        component: 'Input',
      },
      {
        label: t('收件地址'),
        field: 'receiverAddress',
        component: 'Input',
      },
      {
        label: t('状态'),
        field: 'orderStatusStr',
        component: 'Input'
      },
      {
        label: t('寄件订单编号'),
        field: 'printOrderId',
        component: 'Input',
      },
  ];

  const [registerForm, { resetFields, setFieldsValue,validate }] = useForm({
    schemas: inputFormSchemas,
    baseColProps: { lg: 12, md: 24 },
    labelWidth: 120,
    disabled: true
  });
  const [registerDrawer, { setModalProps, closeModal }] = useModalInner(async (data) => {
    await resetFields();
    logoList.value=[]
    setModalProps({ loading: true });
    if(data.record) {
      imgId.value = data.record.picId
      record.value = data.record || {};
      setFieldsValue(record.value);
      setModalProps({ loading: false });
    }
  });
  const handleClose = () => {
    setTimeout(closeModal);
  }
   onMounted(async () => {
  });
</script>
<style scoped>  ::v-deep .ant-upload-picture-card-wrapper {
  width: 140px;
}

.tips {
  color: #ccc;
  margin-top: 24px;
  width: 300px;
}
 </style>