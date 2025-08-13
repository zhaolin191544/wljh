<!--
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author ThinkGem
-->
<template>
  <BasicModal
    v-bind="$attrs"
    :title="title"
    :okText="title"
    @register="registerModal"
    :minHeight="80"
    :width="424"
  >
    <div class="mt-4" style="color: #000;font-size:20px;text-align: center;margin-top: 40px;">
      是否{{title}}选中商品？
    </div>
    <template #footer>
      <div style="width: 100%; display: flex; justify-content: center;">
        <a-button @click="handleClose" style="margin-right: 50px;width: 120px;height: 40px;">取消</a-button>
        <a-button class="button_hover" style="width: 120px;height: 40px;" type="default" @click="handleSubmit">确认</a-button>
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

  const emit = defineEmits(['success', 'register','submit']);
  const props = defineProps({
    title: String,
  });
  const [registerModal, { setModalProps, closeModal }] = useModalInner(() => {
  }); 
 const handleSubmit = () => {
  setTimeout(closeModal);
  emit('submit');
 }
  const handleClose = () => {
    setTimeout(closeModal);
  }
</script>
<style scoped>
/* .button_hover:hover{
  border-color:#F7665B;
} */
</style>