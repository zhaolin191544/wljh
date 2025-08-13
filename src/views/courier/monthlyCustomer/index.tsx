import { FormProps } from '/@/components/Form';
import { BasicColumn } from '/@/components/Table';
import { useI18n } from '/@/hooks/web/useI18n';
import { areaTreeData as areaTreeDataApi } from '/@/api/sys/area';
import { ref } from 'vue';

const { t } = useI18n('courier.courier');

// TODO: 月结用户筛选表单
export const customerForm: FormProps = {
  baseColProps: { lg: 6, md: 8 },
  labelWidth: 100,
  schemas: [
    {
      label: t('加入时间'),
      field: 'joinDate',
      component: 'RangePicker',
    },
    {
      label: t('客户名称'),
      field: 'userName',
      component: 'Input',
    },
    {
      label: t('手机号码'),
      field: 'phoneNumber',
      component: 'Input',
    },
  ],
  fieldMapToTime: [['joinDate', ['joinTimeStart', 'joinTimeEnd']]],
};
// TODO: 月结用户列表
export const customeTableColumns: BasicColumn[] = [
  {
    title: t('加入时间'),
    dataIndex: 'joinTime',
    key: 'a.join_time',
    sorter: false,
    width: 140,
    align: 'center',
  },
  {
    title: t('客户名称'),
    dataIndex: 'userName',
    key: 'a.user_name',
    sorter: false,
    width: 130,
    align: 'center',
  },
  {
    title: t('手机号码'),
    dataIndex: 'phoneNumber',
    key: 'a.phone_number',
    sorter: false,
    width: 130,
    align: 'center',
  },
  {
    title: t('用户类型'),
    dataIndex: 'userType',
    key: 'a.user_type',
    sorter: false,
    width: 130,
    dictType: 'monthly_settlement_user_type',
    align: 'center',
  },
  {
    title: t('限额'),
    dataIndex: 'amountLimit',
    key: 'a.amount_limit',
    sorter: false,
    width: 130,
    align: 'center',
  },
  // {
  //   title: t('操作'),
  //   dataIndex: 'action',
  //   sorter: false,
  //   width: 130,
  //   slot: 'action',
  //   align: 'center',
  // },
];

// TODO: 月结用户结算筛选表单
export const customerSettleForm: FormProps = {
  actionColOptions: {
    lg: 3,
    md: 3,
  },
  labelWidth: 100,
  schemas: [
    {
      label: t('生成时间'),
      field: 'createDate',
      component: 'RangePicker',
      colProps: {
        lg: 5,
        md: 5,
      },
    },
    {
      label: t('客户名称'),
      field: 'userName',
      component: 'Input',
      colProps: {
        lg: 4,
        md: 4,
      },
    },
    {
      label: t('手机号码'),
      field: 'phoneNumber',
      component: 'Input',
      colProps: {
        lg: 4,
        md: 4,
      },
    },
    {
      label: t('账期'),
      field: 'billingPeriod',
      component: 'RangePicker',
      colProps: {
        lg: 5,
        md: 5,
      },
    },
    {
      label: t('结算状态'),
      field: 'settlementStatus',
      component: 'Select',
      componentProps: {
        dictType: 'monthly_settlement_status',
        allowClear: true,
        showSearch: true,
        optionFilterProp: 'label',
      },
      colProps: {
        lg: 3,
        md: 3,
      },
    },
  ],
  fieldMapToTime: [
    ['createDate', ['billGenerationTimeQueryStart', 'billGenerationTimeQueryEnd']],
    ['billingPeriod', ['settlementDateStart', 'settlementDateEnd']],
  ],
};
// TODO: 月结用户结算列表
export const customeSettleTableColumns: BasicColumn[] = [
  {
    title: t('账单生成时间'),
    dataIndex: 'billGenerationTime',
    key: 'a.billGenerationTime',
    sorter: false,
    width: 140,
    align: 'center',
  },
  {
    title: t('账期'),
    dataIndex: 'billingPeriod',
    key: 'a.billing_period',
    sorter: false,
    width: 140,
    align: 'center',
    slot: 'billingPeriod',
  },
  {
    title: t('客户名称'),
    dataIndex: 'userName',
    key: 'a.user_name',
    sorter: false,
    width: 130,
    align: 'center',
  },
  {
    title: t('手机号码'),
    dataIndex: 'phoneNumber',
    key: 'a.phone_number',
    sorter: false,
    width: 130,
    align: 'center',
  },
  {
    title: t('用户类型'),
    dataIndex: 'userType',
    key: 'a.user_type',
    sorter: false,
    width: 130,
    align: 'center',
    dictType: 'monthly_settlement_user_type',
  },
  {
    title: t('下单次数'),
    dataIndex: 'orderQuantity',
    key: 'a.orderQuantity',
    sorter: false,
    width: 80,
    align: 'center',
  },
  {
    title: t('下单金额(元)'),
    dataIndex: 'amount',
    key: 'a.amount',
    sorter: false,
    width: 80,
    align: 'center',
  },
  {
    title: t('结算状态'),
    dataIndex: 'settlementStatus',
    key: 'a.settlementStatus',
    dictType: 'monthly_settlement_status',
    sorter: false,
    width: 100,
    align: 'center',
  },
  {
    title: t('结算时间'),
    dataIndex: 'settlementTime',
    key: 'a.settlementTime',
    sorter: false,
    width: 130,
    align: 'center',
  },
];
export const customeSettleTableActionColumn: BasicColumn = {
  width: 100,
  fixed: 'right',
  slot: 'action',
};

// TODO: 月结用户结算明细筛选条件
export const customerSettleDetailForm = (): FormProps => {
  // 地市选项
  const areaTreeData = ref<Recordable[]>([]);

  areaTreeDataApi().then((res) => {
    const parentNodes = res.filter((el) => el.isParent);
    function arrayToTree(arr) {
      arr.sort((a, b) => a.id - b.id);
      const result: any = [];
      const map = {};
      for (const item of arr) {
        const { id, pId } = item;
        map[id] = {
          ...item,
          children: [],
        };
        const treeItem = map[id];
        if (!pId || !map[pId]) {
          result.push(treeItem);
        } else {
          map[pId]?.children.push(treeItem);
        }
      }
      return { result, map };
    }
    const data = arrayToTree(parentNodes);
    console.log(data.result);
    areaTreeData.value = data.result;
  });

  return {
    actionColOptions: {
      lg: 3,
      md: 3,
    },
    labelWidth: 100,
    schemas: [
      {
        label: t('下单时间'),
        field: 'orderTime',
        component: 'RangePicker',
        colProps: {
          lg: 6,
          md: 6,
        },
      },
      {
        label: t('订单状态'),
        field: 'logisticsStatus',
        component: 'Select',
        componentProps: {
          dictType: 'logistics_status',
          allowClear: true,
          showSearch: true,
          optionFilterProp: 'label',
        },
        colProps: {
          lg: 5,
          md: 5,
        },
      },
      {
        label: t('姓名'),
        field: 'receiverOrSenderName',
        component: 'Input',
        colProps: {
          lg: 5,
          md: 5,
        },
      },
      {
        label: t('地市'),
        field: 'receiverOrSenderCity',
        component: 'TreeSelect',
        componentProps: ({formModel}) => {
          return {
            treeData: areaTreeData,
            canSelectParent: false,
            allowClear: true,
            labelInValue: true,
            onChange(_, label) {
              formModel['receiverOrSenderCity'] = label
            },
          };
        },
        colProps: {
          lg: 4,
          md: 4,
        },
      },
    ],
    fieldMapToTime: [['orderTime', ['orderTimeStart', 'orderTimeEnd']]],
  };
};
// TODO: 月结用户结算明细列表
export const customeSettleDetailTableColumns: BasicColumn[] = [
  {
    title: t('账期'),
    dataIndex: 'billingPeriod',
    key: 'a.billing_period',
    sorter: false,
    width: 180,
    align: 'center',
    slot: 'billingPeriod',
  },
  {
    title: t('客户名称'),
    dataIndex: 'userName',
    key: 'a.userName',
    sorter: false,
    width: 130,
    align: 'center',
  },
  {
    title: t('手机号码'),
    dataIndex: 'phoneNumber',
    key: 'a.phone_number',
    sorter: false,
    width: 130,
    align: 'center',
  },
  {
    title: t('下单时间'),
    dataIndex: 'orderTime',
    key: 'a.orderTime',
    sorter: false,
    width: 150,
    align: 'center',
  },
  {
    title: t('支付金额(元)'),
    dataIndex: 'amount',
    key: 'a.amount',
    sorter: false,
    width: 130,
    align: 'center',
  },
  {
    title: t('支付状态'),
    dataIndex: 'paymentStatus',
    key: 'a.paymentStatus',
    dictType: 'payment_status',
    sorter: false,
    width: 130,
    align: 'center',
  },
  {
    title: t('寄件人'),
    dataIndex: 'senderName',
    key: 'a.senderName',
    sorter: false,
    width: 130,
    align: 'center',
  },
  {
    title: t('寄件地'),
    dataIndex: 'senderCity',
    key: 'a.senderCity',
    sorter: false,
    width: 130,
    align: 'center',
  },
  {
    title: t('收件人'),
    dataIndex: 'receiverName',
    key: 'a.receiverName',
    sorter: false,
    width: 130,
    align: 'center',
  },
  {
    title: t('收件地'),
    dataIndex: 'receiverCity',
    key: 'a.receiverCity',
    sorter: false,
    width: 130,
    align: 'center',
  },
  {
    title: t('物品'),
    dataIndex: 'stuffCategory',
    key: 'a.stuffCategory',
    sorter: false,
    width: 130,
    align: 'center',
  },
  {
    title: t('订单状态'),
    dataIndex: 'logisticsStatus',
    key: 'a.logisticsStatus',
    dictType: 'logistics_status',
    sorter: false,
    width: 130,
    align: 'center',
  },
];
