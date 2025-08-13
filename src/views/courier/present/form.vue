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
    width="60%"
    @cancel="handleCancel"
  >
    <template #title>
      <Icon :icon="getTitle.icon" class="pr-1 m-1" />
      <span> {{ getTitle.value }} </span>
    </template>
    <BasicForm @register="registerForm">
      <template #categorySlot="{model}">
        <Select 
          placeholder="请选择"
          v-model:value="model.categoryId"
           allowClear
          :options="options"
          />
      </template>
      <template #uploadSlot="{ record }">
        <div class="flex">
          <Upload
            v-model:file-list="logoList"
            action="/wljhjs/a/courier/file/upload"
            list-type="picture-card"
            @change="handleChange"
            style="width: 51%"
            :max-count="1"
            :headers="customHeaders"
          >
          <div v-if="logoList.length<1">
            <p class="ant-upload-drag-icon"><plus-outlined /></p>
            <div>点击上传图片</div>
          </div>
          </Upload>
          <div class="tips">
            备注：仅允许上传jpg、jpeg、png、pdf文件，文件大小限制5MB以内，文件最多上传1个。
          </div>
        </div>
      </template>
      <template #productDepositorySlot>
          <div 
            class="flex"
            v-for="(product,i) in productDepositoryList"
            :key="i"
            style="width: 100%"
          >
            <FormItem class="product_item" :class="[i === productDepositoryList.length -1 ? 'product_style' : '']" :name="product.depositoryId" :label="'所在仓库'+(i+1)">
              <Select 
                placeholder="请选择"
                v-model:value="product.depositoryId"
                allowClear
                :options="deOpositoryOptions"
                style="width: 97.5%;"
              />
            </FormItem>
            <FormItem class="product_item" :class="[i === productDepositoryList.length-1 ? 'product_style' : '']" :name="product.inventoryNum" :label="'库存'+(i+1)">
              <Input 
                placeholder="请输入"
                v-model:value="product.inventoryNum"
                style="width: 82%"
                v-numeric-input
              />
              <Icon icon="ant-design:plus-circle-outlined" size="18" class="m-1" @click="addDepository()"/>
              <Icon v-if="productDepositoryList.length > 1" icon="ant-design:minus-circle-outlined" size="18" class="pr-1 m-1" @click="deleDepository(product,i)" />
            </FormItem>
          </div>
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
    name: 'ViewsSysEmpUserForm',
  });
</script>
<script lang="ts" setup>
  import { defineComponent, ref, computed,onMounted } from 'vue';
  import { Upload,UploadChangeParam,Select,SelectOption, Input, FormItem, Space} from 'ant-design-vue';
  import { PlusOutlined, LoadingOutlined } from '@ant-design/icons-vue'; 
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useGlobSetting } from '/@/hooks/setting';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicForm, FormSchema, useForm } from '/@/components/Form';
  import { BasicModal, useModalInner } from '/@/components/Modal';
  import { savePresent,PresentCategory,gitCategory,depositoryList } from '/@/api/courier/present';
  import { number } from 'vue-types';

  import { getSM4Sign } from '/@/utils/sm4.js';
  // 添加sm4 加密签名
  const { timestamp, sign } = getSM4Sign();
  const customHeaders = {
    'X-Sign': sign,
    'X-Timestamp': timestamp,
    authorization: 'authorization-text',
  };

  const emit = defineEmits(['success', 'register']);
  const { t } = useI18n('sys.empUser');
  const { showMessage } = useMessage();
  const { ctxAdminPath } = useGlobSetting();
  const record = ref<PresentCategory>({} as PresentCategory);
  const getTitle = computed(() => ({
    icon: router.currentRoute.value.meta.icon || 'ant-design:book-outlined',
    value: op.value === 'add'? '新增' : op.value === 'edit'? '编辑' : '详情'
  }));
  const options = ref([])
  const deOpositoryOptions = ref([])
  const op = ref<String>('');
  const logoList = ref<any>([]);
  const postUrl = ref('/courier/file/inline/')
  const logoFileid = ref<string>('');
  const loading = ref<boolean>(false); 
  const depository = ref<number>(0);
  const productDepositoryList = ref([
    {
      depositoryId: '',
      inventoryNum: '',
      status: null
    }
  ]);
  const cacheDepository = ref<any>([])
  const inputFormSchemas: FormSchema[] = [
    {
      label: t('类型名称'),
      field: 'categoryId',
      component: 'Select',
      defaultValue: null,
      componentProps: {
        // api: gitCategory,
        // resultField: 'data',
        // fieldNames: { value: 'id', label: 'categoryName' },
        // labelInValue: true,
      },
      slot: 'categorySlot',
      required: true,
    },
    {
      label: t('礼品名称'),
      field: 'name',
      component: 'Input',
      componentProps: {
        placeholder: '请输入礼品名称',
        allowClear: true,
        maxlength: 20,
      },
      required: true
    },
    {
      label: t(''),
      field: 'productDepositoryList',
      component: 'Input',
      componentProps: {
      },
      slot: 'productDepositorySlot',
      colProps:{ lg: 24, md: 24 }
    },
    {
      label: t('兑换积分'),
      field: 'requiredPoints',
      component: 'Input',
      componentProps: {
        placeholder: '请输入需要兑换的积分值',
        // suffix: '元',
        // maxlength: 8,
      },
      rules: [
        { required: true },
        // { max: 8, message: t('请输入长度在8个数字之间')},
        // { pattern: /^[1-9]\d.*$/, message: t('只支持输入数字并只能保留两位小数点') },
        {
          validator(_rule, value) {
            if(!value){
              return Promise.reject('')
            }
            if(value > 99999999){
              return Promise.reject('请输入正确的单价,价格不能超过99999999')
            }
            if(!/^\d+$/.test(value)){
              return Promise.reject('请输入正确的单价,只能是数字')
            }
            return Promise.resolve()
          },
          trigger: 'blur',
        },
      ],
    },
    {
      label: t('邮寄类型'),
      field: 'mailFeeType',
      component: 'Select',
      componentProps: {
        dictType: 'product_mail_fee_type',
        allowClear: true,
      },
      required: true,
    },
    {
      label: t('单位'),
      field: 'unit',
      component: 'Input',
      componentProps: {
        placeholder: '请输入单位',
        allowClear: true,
        maxlength: 10,
      },
      required: true
    },
    {
      label: t('商品图片'),
      field: 'picId',
      component: 'Upload',
      componentProps: {
      },
      slot: 'uploadSlot'
    },
  ];

  // function handleEmployeeOfficeDelete(record: Recordable) {
  //   employeeOfficeTable.deleteTableDataRecord(record);
  // }
  const [registerForm, { resetFields, setFieldsValue, getFieldsValue, removeSchemaByFiled, validate,appendSchemaByField }] = useForm({
    schemas: inputFormSchemas,
    baseColProps: { lg: 12, md: 12 },
    labelWidth: 120
  });
  const [registerDrawer, { setModalProps, closeModal }] = useModalInner(async (data) => {
    await resetFields();
    op.value = data.op || 'add';
    logoList.value=[]
    logoFileid.value = ''
    setModalProps({ loading: true });
    if(data.record) {
      data.record.mailFeeType = data.record.mailFeeType.toString()
      productDepositoryList.value = data.record.productDepositoryList
      record.value = (data.record || {}) as PresentCategory;
      if(data.record.picId) {
        logoList.value[0]= {type:'image/png', status:'done',url:ctxAdminPath+postUrl.value+data.record.picId }
        logoFileid.value = data.record.picId
      }
      // ctrlPermi.value = res.ctrlPermi || '2';
      setFieldsValue(record.value);
      setModalProps({ loading: false });
    } else {
      productDepositoryList.value = [
        {
          depositoryId: '',
          inventoryNum: '',
          status: null
        }
      ]
      record.value = (data.record || {}) as PresentCategory;
      setModalProps({ loading: false });
    }
  });
  async function handleSubmit() {
    try {
      const data = await validate();
      setModalProps({ confirmLoading: true });
      data.picId = logoFileid.value;
      data.productDepositoryList = [...productDepositoryList.value, ...cacheDepository.value]
      for(let i=0; i < data.productDepositoryList.length; i++ ) {
        if(!data.productDepositoryList[i].depositoryId || !data.productDepositoryList[i].inventoryNum ){
          showMessage(t('所在仓库与库存不能为空!'));
          return 
        }
      }
      data.id = record.value.id ? record.value.id : '';
      const res = await savePresent(data);
      showMessage(res?.msg);
      if(res?.code=== '200') {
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
    if(op.value === 'add') {
      productDepositoryList.value = [{
        depositoryId: '',
        inventoryNum: '',
        status: null
      }]
    }else{
      emit('success', '');
    }
    setTimeout(closeModal);
  }
  const handleCancel = () => {
    if(op.value === 'add') {
      productDepositoryList.value = [{
        depositoryId: '',
        inventoryNum: '',
        status: null
      }]
    }else{
      emit('success', '');
    }
    emit('success', '');
  }
  /**
   * 图片上传
   */
   const handleChange = (info: UploadChangeParam) => {
    if (info.file.status !== 'uploading') {
      logoFileid.value = ''
    }
    if (info.file.status === 'done') {
      console.log(info.file.response.data.fileId, 'file');
      logoFileid.value = info.file.response.data.fileId;
      showMessage(`上传成功`);
    } else if (info.file.status === 'error') {
      showMessage(`上传失败`);
    }
  };
  // 添加仓库
  const addDepository = () => {
    let obj = {
      depositoryId: '',
      inventoryNum: '',
      status: null
    }
    productDepositoryList.value.push(obj)
  }
  // 所在仓库不能重复选择
  const handleSelectStorehouse=(value)=> {
    // for(let i=0; i < productDepositoryList.value.length; i++ ) {
    //     if(productDepositoryList.value[i].depositoryId === value){
    //       showMessage(t('所在仓库不能重复!'));
    //       return 
    //     } 
    // }
  }
  const deleDepository = (item,index) => {
    if(item.id) {
      item.status = 1
      cacheDepository.value.push(item)
    }
    productDepositoryList.value.splice(index,1)
  }
  // 
  const vNumericInput ={
     mounted(el){
      el.addEventListener('input', (event) =>{
         const value = event.target.value.replace(/[^\d]/g,'')
         event.target.value = value
      })
     }
  }
   onMounted(async () => {
    let res = await gitCategory()
    options.value = res? res?.data?.map(item => {
      return {
        value: item.id,
        label: item.categoryName
      }
    }) : []
    let deOpository = await depositoryList()
    deOpositoryOptions.value = deOpository? deOpository?.data?.map(item => {
      return {
        value: item.id,
        label: item.name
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
:deep(.product_item .ant-form-item-label > label::before){
    display: inline-block;
    margin-right: 4px;
    color: #ff4d4f;
    font-size: 14px;
    font-family: SimSun, sans-serif;
    line-height: 1;
    content: '*';
}
 </style>