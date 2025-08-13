<!--
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author ThinkGem
-->
<template>
  <div>
    <BasicTable @register="registerTable">
      <template #form-statusSlot="data">
          <Select v-model:value="data.model.productStatus" allowClear>
             <SelectOption value="1">上架</SelectOption>
             <SelectOption value="0">下架</SelectOption>
          </Select>
      </template>
      <template #tableTitle>
        <Icon :icon="getTitle.icon" class="m-1 pr-1" />
        <span> {{ getTitle.value }} </span>
      </template>
      <template #toolbar>
        <a-button type="primary" class="button_handle" @click="handleForm({ op: 'add' })">
          <Icon icon="fluent:add-12-filled" />{{ t('新增') }}
        </a-button>
        <a-button class="button_handle" danger  @click="handleUpdateProduct('2')">
          <Icon icon="ant-design:delete-outlined" /> {{ t('删除') }}
        </a-button>
        <a-button class="button_handle" type="default" @click="handleUpdateProduct('1')">
          {{ t('上架') }}
        </a-button>
        <a-button class="button_handle" type="default" @click="handleUpdateProduct('0')">
          {{ t('下架') }}
        </a-button>
      </template>
      <template #imageSlot="{ record }">
         <div v-if="record.picId">
          <a-image style="width:80px;"  :src="ctxAdminPath+postUrl+record.picId" alt="图片" />
         </div>
      </template>
      <template #statusSlot="{ record }">
         <div v-if="record.productStatus">
            <span>{{ record.productStatus == '0' ? '下架' : '上架' }}</span>
         </div>
      </template>
    </BasicTable>
    <InputForm @register="registerDrawer" @success="handleSuccess" />
    <!-- <FormAuthDataScope @register="registerAuthDataSourceDrawer" @success="handleSuccess" /> -->
    <FormImport @register="registerImportModal" @success="handleSuccess" />
    <UpdateImport @register="updateImportModal" @success="handleSuccess" @submit="handleProductSubmit" :title="title" />
  </div>
</template>
<script lang="ts">
  export default defineComponent({
    name: 'ViewsSysEmpUserList',
  });
</script>
<script lang="ts" setup>
  import { defineComponent, onMounted, watch, ref } from 'vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { useGlobSetting } from '/@/hooks/setting';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicTable, BasicColumn, useTable } from '/@/components/Table';
  import { InputNumber, message, Empty as AEmpty, Image as AImage, Select, SelectOption} from 'ant-design-vue';
  import { presentlistData,updateProductStatusPresent,gitCategory,deleteByIdsProductStatusPresent } from '/@/api/courier/present';
  // import { useDrawer } from '/@/components/Drawer';
  import { useModal } from '/@/components/Modal';
  import { FormProps } from '/@/components/Form';
  import InputForm from './form.vue';
  import FormImport from './formImport.vue';
  import UpdateImport from './updateImport.vue';
  const { t } = useI18n('sys.empUser');
  const { showMessage } = useMessage();
  const { ctxAdminPath } = useGlobSetting();
  const getTitle = {
    icon: router.currentRoute.value.meta.icon || 'simple-line-icons:user',
    value: router.currentRoute.value.meta.title || t('礼品列表'),
  };
  const options = ref([])
  const postUrl = ref('/courier/file/inline/')
  // const postList = ref<Recordable>([]);
  // const roleList = ref<Recordable>([]);
  const title = ref<String>();
  const searchForm: FormProps = {
    baseColProps: { lg: 6, md: 8 },
    labelWidth: 80,
    schemas: [
      {
        label: t('创建时间'),
        field: 'createDate',
        component: 'RangePicker',
      },
      {
        label: t('状态'),
        field: 'status',
        component: 'Select',
        componentProps: {
          allowClear: true,
        },
        slot: 'statusSlot'
      },
      {
        label: t('类别名称'),
        field: 'categoryId',
        component: 'Select',
        componentProps: {
          api: gitCategory,
          resultField: 'data',
          fieldNames: { value: 'id', label: 'categoryName' },
          allowClear: true,
        }
      },
      {
        label: t('礼品名称'),
        field: 'name',
        component: 'Input',
      },
    ],
  };

  const tableColumns: BasicColumn[] = [
    {
      title: t('创建时间'),
      dataIndex: 'createDate',
      key: 'a.createDate',
      width: 100,
      
    },
    {
      title: t('礼品图片'),
      dataIndex: 'picId',
      key: 'a.picId',
      slot: 'imageSlot',
      width: 100,
      
    },
    {
      title: t('类别名称'),
      dataIndex: 'categoryName',
      key: 'a.category_name',
      width: 100,
    },
    {
      title: t('礼品名称'),
      dataIndex: 'name',
      key: 'a.name',
      sorter: true,
      width: 80
    },
    {
      title: t('总库存量'),
      dataIndex: 'allInventoryNum',
      key: 'a.allInventoryNum',
      width: 80
    },
    {
      title: t('所在仓库'),
      dataIndex: 'depositoryName',
      key: 'a.depository_name',
      width: 80
    },
    {
      title: t('兑换积分'),
      dataIndex: 'requiredPoints',
      key: 'c.required_points',
      width: 80,
    },
    {
      title: t('邮费类型'),
      dataIndex: 'mailFeeType',
      key: 'a.mailFeeType',
      width: 80,
      dictType: 'product_mail_fee_type',
    },
    {
      title: t('状态'),
      dataIndex: 'status',
      key: 'a.status',
      width: 80,
      slot: 'statusSlot',
    },
  ];

  const actionColumn: BasicColumn = {
    width: 160,
    actions: (record: Recordable) => [
      {
        // icon: 'clarity:note-edit-line',
        label: t('编辑'),
        onClick: handleForm.bind(this, { record: record, op: 'edit' }),
        ifShow: record.productStatus !== '1'
        // type: 'primary',
      },
      {
        // icon: 'ant-design:stop-outlined',
        color: 'error',
        label: t('删除'),
        popConfirm: {
          title: t('是否确认删除该商品'),
          confirm: handleDeleteGoods.bind(this, [record],1),
        },
        ifShow: record.productStatus !== '1'
      }
    ],
  };

  const [registerDrawer, { openModal: openDrawer }] = useModal();
  // const [registerAuthDataSourceDrawer, { openDrawer: openAuthDataScopeDrawer }] = useDrawer();
  const [registerTable, { reload, getForm,getSelectRowKeys,clearSelectedRowKeys,getSelectRows }] = useTable({
    api: presentlistData,
    beforeFetch: (params) => {
      params.createDate_gte = params.createDate?.[0] || '';
      params.createDate_lte = params.createDate?.[1] || '';
      params.createDate = undefined
      return params;
    },
    fetchSetting: {
      listField: 'data.list',
      totalField: 'data.count',
    },
    clickToRowSelect: false,
    rowSelection: { type: 'checkbox' },
    immediate: false,
    columns: tableColumns,
    actionColumn: actionColumn,
    formConfig: searchForm,
    showTableSetting: true,
    useSearchForm: true,
    canResize: true,
    // pagination: { defaultPageSize: 10 },
  });

  onMounted(async () => {
    reload();
    let res = await gitCategory()
    options.value = res? res?.data?.map(item => {
      return {
        value: item.id,
        label: item.categoryName
      }
    }) : []
  });

  // watch(
  //   () => props.treeCode,
  //   async () => {
  //     await getForm().setFieldsValue({
  //       'employee.office.officeCode': props.treeCode,
  //       'employee.office.officeName': props.treeName,
  //     });
  //     reload();
  //   },
  // );
  
  function handleForm(record: Recordable) {
    openDrawer(true, record);
  }
  const [registerImportModal, { openModal: importModal }] = useModal();
  const [updateImportModal, { openModal: updateModal }] = useModal();
  function handleImport() {
    importModal(true, {});
  }

  // 打开批量上下架、删除
  function handleUpdateProduct(num) {
    let presentList:any = getSelectRowKeys()
    if(presentList.length < 1) {
      showMessage('请选择礼品！');
      return
    }
    updateModal(true, {});
    title.value= num ==='1' ? "上架" : num ==='0' ? '下架' : '删除'
  }
  // 批量上下架
  const handleProductSubmit= async() => {
    let productStatus = title.value ==='上架' ? "1" : title.value ==='下架' ? '0' : '2'
    let presentList:any = productStatus ==='2' ? getSelectRows() : getSelectRowKeys()
    if(presentList.length < 1) {
      return
    }
    if(productStatus === '2') {
      handleDeleteGoods(presentList,0)
    } else {
      handleUpdateProductSubmit(presentList,productStatus)
    }
  }
 // 批量上下架商品
  async function handleUpdateProductSubmit(presentList,productStatus) {
    const res = await updateProductStatusPresent({ids:presentList.toString(),productStatus:productStatus});
    showMessage(res.msg);
    clearSelectedRowKeys()
    reload();
  }
  // 删除商品
  async function handleDeleteGoods(record: any,status) {
    console.log(555,record)
    let goodsList = record.filter(item => {
      if(item.productStatus === '0') {
        return item.id
      }
    }).map(item=>{
      if(item.productStatus === '0') {
        return item.id
      }
    })
    if(goodsList.length < 1) {
      showMessage('上架商品不能被删除!');
      return
    }
    const res = await deleteByIdsProductStatusPresent({ids:goodsList.toString()});
    if(status === 0) {
      showMessage(res.msg);
    } else{
      showMessage('删除成功!');
    }
    clearSelectedRowKeys()
    reload();
  }
  function handleSuccess(_record: Recordable) {
    reload();
  }
</script>
<style lang="less" scoped>

</style>