// TODO: 邮箱、电话正则规则
type Reg = {
  phoneReg: RegExp;
  regexHongKongMobile: RegExp;
  regexMacauMobile: RegExp;
  emailReg: RegExp;
  internationalReg: RegExp;
};
const testReg: Reg = {
  phoneReg: /^1[3-9]\d{9}$/, // 电话正则
  regexHongKongMobile: /^(\+?852-?)?[5-9]\d{7}$/, // 香港电话正则
  regexMacauMobile: /^(\+?853-?)?6[68]\d{5}$/, // 澳门电话正则
  emailReg: /^([A-Za-z0-9_\-\.])+\@([A-Za-z0-9_\-\.])+\.([A-Za-z]{2,4})$/, // 邮箱正则
  internationalReg:
    /^(((\\+\\d{2}-)?0\\d{2,3}-\\d{7,8})|((\\+\\d{2}-)?(\\d{2,3}-)?([1][3,4,5,7,8][0-9]\\d{8})))$/, // 国际电话号码正则
};

function regVerifyPhone(value:string):boolean{
  const test = testReg.phoneReg.test(value) ||  testReg.regexHongKongMobile.test(value) || testReg.regexMacauMobile.test(value);
  return test;
}

export {
  regVerifyPhone
}