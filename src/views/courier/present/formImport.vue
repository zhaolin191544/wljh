<!--
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author ThinkGem
-->
<template>
  <BasicModal
    v-bind="$attrs"
    :title="t('导入')"
    :okText="t('导入')"
    @register="registerModal"
    :minHeight="120"
    :width="764"
  >
    <div class="p-4 pl-10" style="font-size:16px">
     <div class="mt-5">
        1.上传准备: 
        <a-button @click="handleDownloadTemplate()" type="text" style="color:#F7665B;font-size: 16px;">
          {{ t('点击下载导入模板') }}
        </a-button>
      </div>
      <div class="mt-5">
        2.录入数据: <span>请将你的信息填入模板后保存,点击下载导入模板</span>
      </div>
      <div class="mt-5 flex">
        <span>3.上传文件:</span>
        <div class="ml-2">
          <Upload
            accept=".xls,.xlsx"
            :file-list="fileList"
            :before-upload="beforeUpload"
            @remove="handleRemove"
          >
            <a-button> <Icon icon="ant-design:upload-outlined" /> {{ t('选择文件') }} </a-button>
            <span class="ml-4">{{ uploadInfo }}</span>
          </Upload>
          <div class="mt-2" style="color:#B82017;font-size: 12px;">
            {{ t('提示：仅允许导入“xls”或“xlsx”格式文件,文件大小限制10MB,文件数量最多上传1个。') }}
          </div>
        </div>
      </div>
      <div class="mt-5">
        4.上传结果: <span v-if="fileList.length>0" style="color: #0DBc49;">上传成功</span>
      </div>
    </div>
    <template #footer>
      <div class="flex justify-center p-px-5">
        <a-button class="w-px-30" style="height:40px;margin-right:50px" @click="handleClose">取消</a-button>
        <a-button class="w-px-30 button_hover" style="height:40px" type="default" @click="handleSubmit">确认</a-button>
      </div>
    </template>
  </BasicModal>
</template>
<script lang="ts">
  export default defineComponent({
    name: 'ViewsSysEmpUserForm',
  });
</script>
<script lang="ts" setup>
  import { defineComponent, ref } from 'vue';
  import { Upload, Checkbox, Tooltip } from 'ant-design-vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { useGlobSetting } from '/@/hooks/setting';
  import { downloadByUrl } from '/@/utils/file/download';
  import { Icon } from '/@/components/Icon';
  import { BasicModal, useModalInner } from '/@/components/Modal';
  // import { importProduct } from '/@/api/mall/oaMall';

  const emit = defineEmits(['success', 'register']);

  const { t } = useI18n('sys.empUser');
  const { showMessage, showMessageModal } = useMessage();

  const fileList = ref([]);
  // const updateSupport = ref(false);
  const uploadInfo = ref('');

  const beforeUpload = (file: never) => {
    fileList.value = [file];
    return false;
  };

  const handleRemove = () => {
    fileList.value = [];
  };

  const [registerModal, { setModalProps, closeModal }] = useModalInner(() => {
    fileList.value = [];
    // updateSupport.value = false;
    uploadInfo.value = '';
  });

  async function handleDownloadTemplate() {
    const { ctxAdminPath } = useGlobSetting();
    downloadByUrl({
      url: ctxAdminPath + '/gx/gxProductManage/downloadProductTemplate',
      target: '_self',
    });
  }

  function onUploadProgress(progressEvent: ProgressEvent) {
    const complete = ((progressEvent.loaded / progressEvent.total) * 100) | 0;
    if (complete != 100) {
      uploadInfo.value = t('正在导入，请稍后') + ' ' + complete + '%...';
    } else {
      uploadInfo.value = '';
    }
  }

  // async function handleSubmit() {
  //   try {
  //     if (fileList.value.length == 0) {
  //       showMessage(t('请选择要导入的数据文件'));
  //       return;
  //     }
  //     setModalProps({ confirmLoading: true });
  //     const params = {
  //       file: fileList.value[0],
  //       // updateSupport: updateSupport.value ? '1' : '0',
  //     };
  //     const { data } = await importProduct(params, onUploadProgress);
  //     showMessageModal({ content: data });
  //     setTimeout(closeModal);
  //     emit('success');
  //   } catch (error: any) {
  //     if (error && error.errorFields) {
  //       showMessage(t('您填写的信息有误，请根据提示修正。'));
  //     }
  //     console.log('error', error);
  //   } finally {
  //     setModalProps({ confirmLoading: false });
  //   }
  // }
  const handleClose = () => {
    setTimeout(closeModal);
  }
</script>
<style lang="less" scoped>
// .button_hover:hover{
//   border-color:#F7665B;
// }
:deep(.ant-modal-footer){
  border-top: 0 !important;
}
</style>