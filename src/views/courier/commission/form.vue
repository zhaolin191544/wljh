<!--
 * Copyright (c) 2013-Now http://jeesite.com All rights reserved.
 * No deletion without permission, or be held responsible to law.
 * @author liangyaoye
-->
<template>
  <BasicModal
    v-bind="$attrs"
    :showFooter="true"
    :okAuth="'courier:courierFee:edit'"
    @register="registerModal"
    @ok="handleSubmit"
    width="50%"
  >
    <template #title>
      <Icon :icon="getTitle.icon" class="m-1 pr-1" />
      <span> {{ getTitle.value }} </span>
    </template>
    <BasicForm @register="registerForm">
      <template #form-courierInfo="{ model }">
        <a-select
          v-model:value="model.courierInfo"
          :disabled="isEdit"
          placeholder="请选择快递公司"
          style="width: 100%"
          :filter-option="false"
          :not-found-content="fetching ? undefined : null"
          :options="courierData"
          :field-names="{ value: 'id', label: 'courierName' }"
          label-in-value
          show-search
        >
          <template v-if="fetching" #notFoundContent>
            <a-spin size="small" />
          </template>
        </a-select>
      </template>
    </BasicForm>
    <Divider />
    <div class="flex justify-between mb-5">
      <div >推广员信息</div>
      <a-button type="primary" @click="handleAdd">增加</a-button>
    </div>
    <Table bordered :data-source="tableData" :columns="isEdit ? columnss :columns">
          <template #bodyCell="{ column, text, record }">
            <template v-if="column.dataIndex === 'role'">
              <div class="editable-cell">
                <div v-if="editableData[record.key]" class="editable-cell-input-wrapper">
                  <ASelect
                      style="width:150px"
                      :options="roleList"
                      placeholder="请选择"
                      v-model:value="editableData[record.key].role"
                      :allow-clear="true"
                  
                    >
                  </ASelect>
                  <!-- <a-input
                    :custon-style="{width:'50px'}"
                    v-model:value="editableData[record.key].userCode"
                    @pressEnter="save(record.key)"
                  /> -->
                  <check-outlined class="editable-cell-icon-check" @click="save(record.key)" />
                </div>
                <div v-else class="editable-cell-text-wrapper">
                  {{ text=='0' ? '主推广员' : text=='1' ? '辅助推广员' : ' ' }}
                  <edit-outlined class="editable-cell-icon" @click="edit(record.key)" />
                </div>
              </div>
            </template>
            <template v-else-if="column.dataIndex === 'userCode'">
              <div class="editable-cell">
                <div v-if="editableData[record.key]" class="editable-cell-input-wrapper">

                  <ASelect
                      style="width:150px"
                      :options="userList"
                      placeholder="请选择"
                      v-model:value="editableData[record.key].userCode"
                      :allow-clear="true"
                      @change="onChange"
                    >
                  </ASelect>
                  <!-- <a-input
                    v-model:value="editableData[record.key].mainUser"
                    @pressEnter="save(record.key)"
                  /> -->
                  <check-outlined class="editable-cell-icon-check" @click="save(record.key)" />
                </div>
                <div v-else class="editable-cell-text-wrapper">
                  {{ text || ' ' }}
                  <edit-outlined class="editable-cell-icon" @click="edit(record.key)" />
                </div>
              </div>
            </template>
            <template v-else-if="column.dataIndex === 'phone'">
              <div class="editable-cell">
                <div v-if="editableData[record.key]" class="editable-cell-input-wrapper">
                  <a-input
                    v-model:value="editableData[record.key].phone"
                    @pressEnter="save(record.key)"
                  />
                  <check-outlined class="editable-cell-icon-check" @click="save(record.key)" />
                </div>
                <div v-else class="editable-cell-text-wrapper">
                  {{ text || ' ' }}
                  <edit-outlined class="editable-cell-icon" @click="edit(record.key)" />
                </div>
              </div>
            </template>
            <template v-else-if="column.dataIndex === 'rate'">
              <div class="editable-cell">
                <div v-if="editableData[record.key]" class="editable-cell-input-wrapper">
                  <a-input
                    suffix="%"
                    v-model:value="editableData[record.key].rate"
                    @pressEnter="save(record.key)"
                  />
                  <check-outlined class="editable-cell-icon-check" @click="save(record.key)" />
                </div>
                <div v-else class="editable-cell-text-wrapper">
                  {{ text || ' ' }}
                  <edit-outlined class="editable-cell-icon" @click="edit(record.key)" />
                </div>
              </div>
            </template>
            <template v-else-if="column.dataIndex === 'operation'">
              <Popconfirm
                v-if="tableData.length"
                title="确定删除吗?"
                @confirm="onDelete(record.key)"
              >
                <a>删除</a>
              </Popconfirm>
            </template>
          </template>
        </Table>
  </BasicModal>
</template>
<script lang="ts" setup name="ViewsCourierCourierFeeForm">
  import { ref, unref, computed ,reactive,UnwrapRef,onMounted} from 'vue';
  import { Select as ASelect, Spin as ASpin,Table ,Popconfirm,Divider} from 'ant-design-vue';
  import { useI18n } from '/@/hooks/web/useI18n';
  import { useMessage } from '/@/hooks/web/useMessage';
  import { router } from '/@/router';
  import { Icon } from '/@/components/Icon';
  import { BasicForm, FormSchema, useForm } from '/@/components/Form';
  import { BasicModal, useModalInner } from '/@/components/Modal';
  import { CourierFee, courierFeeSave, courierFeeForm } from '/@/api/courier/courierFee';
  import { areaListData } from '/@/api/sys/area';
  import { saveCommission, getaAppUser ,getDetail,updateCommission } from '/@/api/courier/commission';
  import {CheckOutlined,EditOutlined} from '@ant-design/icons-vue'
  import { cloneDeep } from 'lodash-es';
  const emit = defineEmits(['success', 'register']);
  
  const { t } = useI18n('courier.courierFee');
  const { showMessage } = useMessage();
  const { meta } = unref(router.currentRoute);
  const record = ref<CourierFee>({} as CourierFee);
  const isEdit = ref(false);
  const tableData=ref([])
  const userList=ref<any>([])
  const getTitle = computed(() => ({
    icon: meta.icon || 'ant-design:book-outlined',
    value: isEdit ? t('编辑佣金配置') : t('新增佣金配置'),
  }));
  const roleList=[
    {
      label:'主推广员',
      value:'0'
    },
    {
      label:'辅助推广员',
      value:'1'
    },
  ]
  // 选择快递公司逻辑
  let lastFetchId = 0;
  const fetching = ref(false);
  const userData=ref({})
  const count = computed(() => tableData.value.length + 1);
  const courierData = ref<Courier[]>([]);
  const editableData: UnwrapRef<Record<string, any>> = reactive({});
  const getUserData=()=>{
    getaAppUser({type:2}).then(res=>{
      console.log(res.data.list,'66666');
      userList.value=res.data.list.map(item=>({
        label:item.realName,
        value:item.sysUserCode,
        phone:item.phoneNumber
      }))
      userData.value=res.data.list.reduce((acc,item)=>{
        acc[item.sysUserCode]=item.realName
        return acc
      },{})
    })
  }
  onMounted(()=>{
    getUserData()
  })
  const onChange=(value,item)=>{
   
    editableData[tableData.value.length].phone=item.phone
    console.log(editableData,'99999');
  }
  const edit = (key: string) => {
    editableData[key] = cloneDeep(tableData.value.filter((item) => key === item.key)[0]);
  };
  const save = (key: string) => {
    Object.assign(tableData.value.filter((item) => key === item.key)[0], editableData[key]);
    delete editableData[key];
  };

  const onDelete = (key: string ) => {
    console.log(key,'key');
    tableData.value = tableData.value.filter((item) => item.key != key);
    console.log(tableData.value,'0000');
  };
  const handleAdd = async() => {

    const newData = {
      key: `${count.value}`,
      role: ``,
      userCode: ``,
      rate:''
    };
    tableData.value.push(newData);
  };
  const columnss = [
    {
      title: '推广员角色',
      dataIndex: 'role',
      width:'20%',
    },
    {
      title: '推广员姓名',
      dataIndex: 'userCode',
      width:'20%',
    },

    {
      title: '佣金比例',
      dataIndex: 'rate',
      width:'20%',
    },
    {
      title:'操作',
      dataIndex:'operation',
      width:'20%',
    }
  ];
  const columns = [
    {
      title: '推广员角色',
      dataIndex: 'role',
      width:'20%',
    },
    {
      title: '推广员姓名',
      dataIndex: 'userCode',
      width:'20%',
    },
    {
      title: '手机号码',
      dataIndex: 'phone',
      width:'20%',
    },
    {
      title: '佣金比例',
      dataIndex: 'rate',
      width:'20%',
    },
    {
      title:'操作',
      dataIndex:'operation',
      width:'20%',
    }
  ];

  const inputFormSchemas: FormSchema[] = [
    {
      label: t('用户名称'),
      field: 'customerName',
      component: 'Input',
      componentProps: {
        disabled:isEdit
      },

      required: true,
    },

    {
      label: t('佣金比例'),
      field: 'sumRate',
      component: 'Input',
      componentProps: {
        maxlength: 8,
        suffix: '%',
      },
      required: true,
    },
  ];

  const [registerForm, { resetFields, setFieldsValue, validate }] = useForm({
    labelWidth: 120,
    schemas: inputFormSchemas,
    baseColProps: { lg: 12, md: 12 },
  });
  const getName=(object,value)=>{
   return Object.entries(object).find(([key,val])=>val===value)?.[0]
  }
  const [registerModal, { setModalProps, closeModal }] = useModalInner(async (data) => {
    setModalProps({ loading: true });
    isEdit.value = data.isEdit;
    data.sumRate=data.maxRate
    console.log(data, 'data');

    await resetFields();
    const res= await getDetail({customerName:data.customerName})
  
    const list=res.data.map(item=>({
      ...item,
      userCode:getName(userData.value,item.userName)
    }))
    for(const item  of list){
        delete item.customerName
      }
    console.log(list,'999');
    tableData.value=list
    record.value = (data || {}) as CourierFee;
    record.value.__t = new Date().getTime();
    setFieldsValue(record.value);
    setModalProps({ loading: false });
  });

  async function handleSubmit() {
    try {
      
      const data = await validate();
     
      const list=tableData.value.map(item=>({
        
        ...item,
        userName:userData.value[item.userCode]
      }))
      for(const item  of list){
        delete item.key
      }
      console.log(list,'1111');
      const params={
        ...data,
        data:list
      }
      // data.id = record.value.id;

      setModalProps({ confirmLoading: true });
      // const params: any = {
      //   isNewRecord: record.value.isNewRecord,
      //   id: record.value.id,
      // };
      // console.log('submit', params, data, record);
      if(isEdit.value){
        await updateCommission(params);
      }else{
        await saveCommission(params);
      }
      
      showMessage('保存成功');
      setTimeout(closeModal);
      emit('success', params);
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

<style lang="less">
.editable-cell-input-wrapper{
  display: flex;
  align-items: center;
}

</style>
