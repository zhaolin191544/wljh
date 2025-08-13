<!--
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author liangyaoye
-->
<template>
  <div>
    <div class="bg-white rounded mb-4">
      <div class="h-10 flex items-center p-2 border-b border-b-gray-100">
        <div class="title text-base">图片上传</div>
      </div>
      <div class="flex flex-col items-center p-2">
        <div class="flex">
          <div class="mr-4">上传公告图片</div>
          <div class="img-list flex gap-2">
            <div class="img-item">
              <a-upload
                v-model:file-list="banner1"
                name="file"
                action="/wljhjs/a/courier/file/upload"
                list-type="picture-card"
                class="avatar-uploader"
                :show-upload-list="false"
                :max-count="1"
                @change="handleChange($event, banner1)"
                :headers="customHeaders"
              >
                <!-- :before-upload="(file) => beforeUpload(file, 1)" -->
                <div v-if="banner1[0]" class="relative">
                  <Image
                    width="350px"
                    height="130px"
                    :src="`/wljhjs/a/courier/file/inline/${banner1[0]?.response?.data?.fileId}`"
                    :preview="false"
                  />
                  <div class="absolute right-0 top-0 bg-black bg-opacity-30 px-1 rounded">
                    <CloseOutlined @click.stop="banner1 = []" />
                  </div>
                </div>
                <div v-else>
                  <LoadingOutlined v-if="loading1" />
                  <PlusOutlined v-else />
                  <div class="ant-upload-text">点击上传图片</div>
                </div>
              </a-upload>
            </div>
            <div class="img-item">
              <a-upload
                v-model:file-list="banner2"
                name="file"
                action="/wljhjs/a/courier/file/upload"
                list-type="picture-card"
                class="avatar-uploader"
                :show-upload-list="false"
                :max-count="1"
                @change="handleChange($event, banner2)"
                :headers="customHeaders"
              >
                <!-- :before-upload="(file) => beforeUpload(file, 1)" -->
                <div v-if="banner2[0]" class="relative">
                  <Image
                    width="350px"
                    height="130px"
                    :src="`/wljhjs/a/courier/file/inline/${banner2[0]?.response?.data?.fileId}`"
                    :preview="false"
                  />
                  <div class="absolute right-0 top-0 bg-black bg-opacity-30 px-1 rounded">
                    <CloseOutlined @click.stop="banner2 = []" />
                  </div>
                </div>
                <div v-else>
                  <LoadingOutlined v-if="loading2" />
                  <PlusOutlined v-else />
                  <div class="ant-upload-text">点击上传图片</div>
                </div>
              </a-upload>
            </div>
            <div class="img-item">
              <a-upload
                v-model:file-list="banner3"
                name="file"
                action="/wljhjs/a/courier/file/upload"
                list-type="picture-card"
                class="avatar-uploader"
                :show-upload-list="false"
                :max-count="1"
                @change="handleChange($event, banner3)"
                :headers="customHeaders"
              >
                <!-- :before-upload="(file) => beforeUpload(file, 1)" -->
                <div v-if="banner3[0]" class="relative">
                  <Image
                    width="350px"
                    height="130px"
                    :src="`/wljhjs/a/courier/file/inline/${banner3[0]?.response?.data?.fileId}`"
                    :preview="false"
                  />
                  <div class="absolute right-0 top-0 bg-black bg-opacity-30 px-1 rounded">
                    <CloseOutlined @click.stop="banner3 = []" />
                  </div>
                </div>
                <div v-else>
                  <LoadingOutlined v-if="loading3" />
                  <PlusOutlined v-else />
                  <div class="ant-upload-text">点击上传图片</div>
                </div>
              </a-upload>
            </div>
          </div>
        </div>
        <div class="desc">
          说明:上传单张图片大小不超过200K，图片支持jpg、jpeg、png、gif格式。建议尺寸：350x130 像素
        </div>
        <div class="flex gap-2 mt-2">
          <!-- <a-button>取消</a-button> -->
          <a-button type="primary" @click="saveBanner">保存</a-button>
        </div>
      </div>
    </div>
    <BasicTable @register="registerTable">
      <template #tableTitle>
        <Icon :icon="getTitle.icon" class="m-1 pr-1" />
        <span> {{ getTitle.value }} </span>
      </template>
      <template #toolbar>
        <a-button
          v-if="selectedIds.length"
          @click="handleBatchUpdate('0')"
          v-auth="'courier:couponPackage:edit'"
          >{{ t('上架') }}</a-button
        >
        <a-button
          v-if="selectedIds.length"
          @click="handleBatchUpdate('2')"
          v-auth="'courier:couponPackage:edit'"
          >{{ t('下架') }}</a-button
        >
        <a-button
          v-if="selectedIds.length"
          type="danger"
          @click="handleBatchDelete"
          v-auth="'courier:couponPackage:edit'"
        >
          <Icon icon="ant-design:delete-outlined" /> {{ t('批量删除') }}
        </a-button>
        <a-button type="primary" @click="handleForm({})" v-auth="'courier:couponPackage:edit'">
          <Icon icon="fluent:add-12-filled" /> {{ t('新增') }}
        </a-button>
      </template>
      <!-- <template #firstColumn="{ record }">
        <a @click="handleForm({ id: record.id })">
          {{ record.categoryName }}
        </a>
      </template> -->
    </BasicTable>
    <InputForm @register="registerModal" @success="handleSuccess" />
  </div>
</template>
<script lang="ts" setup name="ViewsCourierCouponPackageList">
  import { ref, unref } from 'vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicTable, BasicColumn, useTable } from '/@/components/Table';
  import {
    couponPackageBatchDelete,
    // couponCategoryListData,
    couponPackageDelete,
    couponPackageListData,
    saveBannerImages,
    getBannerList,
    updateStatusByIds,
  } from '/@/api/courier/couponPackage';
  import { useModal } from '/@/components/Modal';
  // import { FormProps } from '/@/components/Form';
  import InputForm from './form.vue';
  // import { courierListData } from '/@/api/courier/courier';
  import { PlusOutlined, LoadingOutlined, CloseOutlined } from '@ant-design/icons-vue';
  import { Upload as AUpload, UploadChangeParam, Image } from 'ant-design-vue';

  const { t } = useI18n('courier.couponPackage');
  const { showMessage, createConfirm } = useMessage();
  const { meta } = unref(router.currentRoute);

  const getTitle = {
    icon: meta.icon || 'ant-design:book-outlined',
    value: t('超值券包'),
  };

  import { getSM4Sign } from '/@/utils/sm4.js';
  // 添加sm4 加密签名
  const { timestamp, sign } = getSM4Sign();
  const customHeaders = { 'X-Sign': sign, 'X-Timestamp': timestamp };
  console.log(customHeaders);

  const banner1 = ref<any[]>([]);
  const banner2 = ref<any[]>([]);
  const banner3 = ref<any[]>([]);

  const loading1 = ref(false);
  const loading2 = ref(false);
  const loading3 = ref(false);

  // const beforeUpload = (file, sort) => {
  //   console.log(file);
  //   console.log(sort);
  //   return false;
  // };

  /**
   * 图片上传
   */
  const handleChange = (info: UploadChangeParam, val) => {
    // if (info.file.status !== 'uploading') {
    //   // console.log(info.file, info.fileList);
    // }
    // console.log(info.fileList,'handleChange')
    console.log(info);
    console.log(val);
    if (info.file.status === 'done') {
      console.log(info.file.response.data.fileId, 'file');
      // val.value = info.file.response.data.fileId;
      showMessage(`上传成功`);
    } else if (info.file.status === 'error') {
      showMessage(`上传失败`);
    }
  };
  const saveBanner = () => {
    const list = [banner1, banner2, banner3]
      .map((v) => v.value?.[0]?.response?.data?.fileId || '')
      .map((id, i) => ({ fileId: id, sort: i }))
      .filter((v) => !!v.fileId);
    saveBannerImages(list).then((res) => {
      console.log(res);
      showMessage(`保存成功`);
    });
  };

  getBannerList().then((res) => {
    console.log(res);
    if (res.data.find((el) => el.sort === 0)?.fileId) {
      banner1.value[0] = {
        response: { data: { fileId: res.data.find((el) => el.sort === 0).fileId } },
      };
    }
    if (res.data.find((el) => el.sort === 1)?.fileId) {
      banner2.value[0] = {
        response: { data: { fileId: res.data.find((el) => el.sort === 1).fileId } },
      };
    }
    if (res.data.find((el) => el.sort === 2)?.fileId) {
      banner3.value[0] = {
        response: { data: { fileId: res.data.find((el) => el.sort === 2).fileId } },
      };
    }
  });

  const selectedIds = ref<string[]>([]);

  // const searchForm: FormProps = {
  //   baseColProps: { lg: 6, md: 8 },
  //   labelWidth: 90,
  //   schemas: [
  //     {
  //       label: t('创建时间'),
  //       field: 'dateRange',
  //       component: 'RangePicker',
  //     },
  //     {
  //       label: t('大类名称'),
  //       field: 'categoryId',
  //       component: 'Select',
  //       componentProps: {
  //         api: couponCategoryListData,
  //         allowClear: true,
  //         resultField: 'data.list',
  //         fieldNames: { value: 'id', label: 'categoryName' },
  //         labelInValue: true,
  //         immediate: true,
  //       },
  //     },
  //     {
  //       label: t('小类名称'),
  //       field: 'smallCategoryName',
  //       component: 'Input',
  //     },
  //     // {
  //     //   label: t('券值'),
  //     //   field: 'couponValue',
  //     //   component: 'Input',
  //     // },
  //     // {
  //     //   label: t('满足金额'),
  //     //   field: 'satisfyAmount',
  //     //   component: 'Input',
  //     // },
  //     // {
  //     //   label: t('兑换积分'),
  //     //   field: 'requiredPoints',
  //     //   component: 'Input',
  //     // },
  //     {
  //       label: t('适用寄件方式'),
  //       field: 'sendType',
  //       component: 'Select',
  //       componentProps: {
  //         dictType: 'send_type',
  //         // mode: 'multiple',
  //       },
  //     },
  //     {
  //       label: t('适用快递'),
  //       field: 'courierId',
  //       component: 'Select',
  //       componentProps: {
  //         api: courierListData,
  //         resultField: 'data.list',
  //         fieldNames: { value: 'id', label: 'courierName' },
  //         mode: 'multiple',
  //         allowClear: true,
  //       },
  //     },
  //     {
  //       label: t('状态'),
  //       field: 'status',
  //       component: 'Select',
  //       componentProps: {
  //         dictType: 'sys_search_status',
  //         allowClear: true,
  //         onChange: handleSuccess,
  //       },
  //     },
  //   ],
  // };

  const tableColumns: BasicColumn[] = [
    {
      title: t('创建时间'),
      dataIndex: 'createDate',
      key: 'a.create_date',
      width: 130,
      align: 'center',
    },
    {
      title: t('优惠券类型1'),
      dataIndex: 'category1Name',
      key: 'a.category_1_name',
      width: 130,
      align: 'center',
    },
    {
      title: t('优惠券金额1'),
      dataIndex: 'couponValue1',
      key: 'a.coupon_value_1',
      width: 130,
      align: 'center',
    },
    {
      title: t('优惠券类型2'),
      dataIndex: 'category2Name',
      key: 'a.category_2_name',
      width: 130,
      align: 'center',
    },
    {
      title: t('优惠券金额'),
      dataIndex: 'couponValue2',
      key: 'a.coupon_value_2',
      width: 130,
      align: 'center',
    },
    {
      title: t('券包原价'),
      dataIndex: 'originalPrice',
      key: 'a.original_price',
      width: 130,
      align: 'center',
    },
    {
      title: t('券包优惠价'),
      dataIndex: 'discountedPrice',
      key: 'a.discounted_price',
      width: 130,
      align: 'center',
    },
    {
      title: t('券包状态'),
      dataIndex: 'status',
      key: 'a.status',
      width: 130,
      align: 'center',
      dictType: 'sys_search_status',
    },
  ];

  const actionColumn: BasicColumn = {
    width: 160,
    actions: (record: Recordable) => [
      {
        icon: 'clarity:note-edit-line',
        title: t('编辑'),
        onClick: handleForm.bind(this, { id: record.id }),
        auth: 'courier:couponPackage:edit',
      },
      {
        icon: 'ant-design:delete-outlined',
        color: 'error',
        title: t('删除'),
        popConfirm: {
          title: t('是否确认删除券包'),
          confirm: handleDelete.bind(this, record),
        },
        auth: 'courier:couponPackage:edit',
      },
    ],
  };

  const [registerModal, { openModal }] = useModal();
  const [registerTable, { reload }] = useTable({
    api: couponPackageListData,
    beforeFetch: (params) => {
      // params.createDate_gte = params.dateRange[0] || '';
      // params.createDate_lte = params.dateRange[1] || '';
      // params.couponType = 0;
      return params;
    },
    afterFetch: () => {
      // 清空已选择
      // selectedIds.value = [];
    },
    fetchSetting: {
      // // 请求接口当前页数
      // pageField: 'string',
      // // 每页显示多少条
      // sizeField: 'string',
      // 请求结果列表字段  支持 a.b.c
      listField: 'data.list',
      // 请求结果总数字段  支持 a.b.c
      totalField: 'data.count',
    },
    columns: tableColumns,
    actionColumn: actionColumn,
    showTableSetting: true,
    // formConfig: searchForm,
    // useSearchForm: true,
    canResize: true,
    rowSelection: {
      onChange: (selectedRowKeys, selectedRows) => {
        console.log(selectedRowKeys);
        selectedIds.value = selectedRowKeys as string[];
        console.log(selectedRows);
      },
    },
  });

  function handleForm(record: Recordable) {
    openModal(true, record);
  }

  async function handleDelete(record: Recordable) {
    const params = { id: record.id };
    const res = await couponPackageDelete(params);
    showMessage(res.msg);
    handleSuccess();
  }

  async function handleBatchDelete() {
    await new Promise<void>((resolve) => {
      createConfirm({
        iconType: 'warning',
        title: '提示',
        content: '确认删除？',
        onOk: () => resolve(),
      });
    });
    const res = await couponPackageBatchDelete({ ids: selectedIds.value.join() });
    showMessage(res.msg);
    handleSuccess();
  }
  async function handleBatchUpdate(status) {
    await new Promise<void>((resolve) => {
      createConfirm({
        iconType: 'warning',
        title: '提示',
        content: `确认${status == '0' ? '上架' : '下架'}？`,
        onOk: () => resolve(),
      });
    });
    const res = await updateStatusByIds({ ids: selectedIds.value.join(), status });
    showMessage(res.msg);
    handleSuccess();
  }

  function handleSuccess() {
    reload();
  }
</script>

<style lang="less" scoped>
  .img-item :deep(.ant-upload.ant-upload-select-picture-card) {
    width: 350px;
    height: 130px;
  }
</style>
