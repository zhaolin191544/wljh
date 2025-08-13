<!--
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author liangyaoye
-->
<template>
  <BasicModal
    v-bind="$attrs"
    :showFooter="true"
    :okAuth="'courier:courier:edit'"
    @register="registerModal"
    @ok="handleSubmit"
    width="60%"
  >
    <template #title>
      <Icon :icon="getTitle.icon" class="m-1 pr-1" />
      <span> {{ getTitle.value }} </span>
    </template>
    <BasicForm @register="registerForm">
      <template #upload_logo>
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
            <div v-if="logoList.length < 1">
              <p class="ant-upload-drag-icon"><plus-outlined /></p>
              <div>点击上传图片</div>
            </div>
          </Upload>
          <div class="tips">
            备注：仅允许上传jpg、jpeg、png、pdf文件，文件大小限制5MB以内，文件最多上传1个。
          </div>
        </div>
      </template>
    </BasicForm>
  </BasicModal>
</template>
<script lang="ts" setup name="ViewsCourierCourierForm">
  import { ref, unref, computed } from 'vue';
  import { PlusOutlined } from '@ant-design/icons-vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicForm, FormSchema, useForm } from '/@/components/Form';
  import { BasicModal, useModalInner } from '/@/components/Modal';
  import { Courier, courierSave, courierForm, getFileInline } from '/@/api/courier/courier';
  import { Upload, UploadChangeParam } from 'ant-design-vue';
  const emit = defineEmits(['success', 'register']);

  const { t } = useI18n('courier.courier');
  const { showMessage } = useMessage();
  const { meta } = unref(router.currentRoute);
  const record = ref<Courier>({} as Courier);
  const logoList = ref<any>([]);
  const logoFileid = ref<string>('');
  const getTitle = computed(() => ({
    icon: meta.icon || 'ant-design:book-outlined',
    value: record.value.id ? t('编辑快递公司') : t('新增快递公司'),
  }));

  import { getSM4Sign } from '/@/utils/sm4.js';
  // 添加sm4 加密签名
  const { timestamp, sign } = getSM4Sign();
  const customHeaders = {
    'X-Sign': sign,
    'X-Timestamp': timestamp,
    authorization: 'authorization-text',
  };

  const inputFormSchemas: FormSchema[] = [
    // {
    //   label: t('快递公司编码'),
    //   field: 'courierCode',
    //   component: 'Input',
    //   componentProps: {
    //     maxlength: 10,
    //   },
    // },
    {
      label: t('公司名称'),
      field: 'courierName',
      component: 'Input',
      componentProps: {
        maxlength: 127,
      },
      required: true,
    },
    {
      label: t('公司编码'),
      field: 'courierCode',
      component: 'Input',
      componentProps: {
        maxlength: 127,
      },
      required: true,
    },
    // {
    //   label: t('企业名称'),
    //   field: 'companyName',
    //   component: 'Input',
    //   componentProps: {
    //     maxlength: 127,
    //   },
    //   required: true,
    // },
    {
      label: t('法人'),
      field: 'legalPerson',
      component: 'Input',
      componentProps: {
        maxlength: 127,
      },
      required: true,
    },
    {
      label: t('法人电话'),
      field: 'legalPhone',
      component: 'Input',
      componentProps: {
        maxlength: 127,
      },
      rules: [
        { required: true },
        {
          pattern: /(^0[1-9]{1}\d{8,10}$)|(^1[3,4,5,6,7,8,9]\d{9}$)/g,
          message: t('请输入固话或手机号码'),
        },
      ],
    },
    {
      label: t('关键联系人'),
      field: 'contactPerson',
      component: 'Input',
      componentProps: {
        maxlength: 127,
      },
      required: true,
    },
    {
      label: t('关键联系人电话'),
      field: 'contactPhone',
      component: 'Input',
      componentProps: {
        maxlength: 127,
      },
      rules: [
        { required: true },
        {
          pattern: /(^0[1-9]{1}\d{8,10}$)|(^1[3,4,5,6,7,8,9]\d{9}$)/g,
          message: t('请输入固话或手机号码'),
        },
      ],
    },
    {
      label: t('上传公司logo'),
      field: 'dataMap',
      component: 'Upload',
      slot: 'upload_logo',
      required: true,
      // componentProps: {
      //   listType:'picture-card',
      //   loadTime: computed(() => record.value.__t),
      //   bizKey: computed(() => record.value.id),
      //   bizType: 'courier_image',
      //   uploadType: 'image',
      // },
      // colProps: { lg: 24, md: 24 },
    },
  ];

  const [registerForm, { resetFields, setFieldsValue, validate }] = useForm({
    labelWidth: 140,
    schemas: inputFormSchemas,
    baseColProps: { lg: 24, md: 24 },
  });

  const [registerModal, { setModalProps, closeModal }] = useModalInner(async (data) => {
    setModalProps({ loading: true });
    await resetFields();
    let res;
    console.log(data, 'data');
    logoList.value = [];
    if (data.id) {
      const result = await courierForm(data);
      if (result.data.logoFileId) {
        const file = await getFileInline(result.data.logoFileId);
        const fileimg = URL.createObjectURL(file);
        logoList.value[0] = { type: 'image/png', status: 'done', url: fileimg };
      }
      res = result.data || {};
    }
    record.value = (res || {}) as Courier;
    record.value.__t = new Date().getTime();
    setFieldsValue(record.value);
    setModalProps({ loading: false });
  });

  /**
   * 图片上传
   */
  const handleChange = (info: UploadChangeParam) => {
    if (info.file.status !== 'uploading') {
      // console.log(info.file, info.fileList);
    }
    // console.log(info.fileList,'handleChange')
    if (info.file.status === 'done') {
      console.log(info.file.response.data.fileId, 'file');
      logoFileid.value = info.file.response.data.fileId;
      showMessage(`上传成功`);
    } else if (info.file.status === 'error') {
      showMessage(`上传失败`);
    }
  };

  async function handleSubmit() {
    try {
      const data = await validate();
      data.id = record.value.id;
      data.logoFileId = logoFileid.value;
      setModalProps({ confirmLoading: true });
      const params: any = {
        isNewRecord: record.value.isNewRecord,
        id: record.value.id,
      };
      // console.log('submit', params, data, record);
      const res = await courierSave(params, data);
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

<style lang="less" scoped>
  ::v-deep .ant-upload-picture-card-wrapper {
    width: 140px;
  }

  .tips {
    color: #ccc;
    margin-top: 50px;
    width: 300px;
  }
</style>
