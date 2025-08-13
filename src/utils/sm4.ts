import sm4 from '@haici/gmsm4';

export const getSM4Sign = () => {
  // gm sm4加密
  const timestamp = Date.now() + '';
  // 密钥
  const key = '9f58a20946b47e190003ec716c1c457d';

  const sign = sm4.encryptWithECB(key, timestamp).toLowerCase(); //加密
  // const deData = sm4.decryptWithECB('9f58a20946b47e190003ec716c1c457d', sign) //解密

  return {
    timestamp,
    sign,
  };
};
