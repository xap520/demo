const siteConfigs = require('./config/sites.js');
const getCommitInfo = require('./commitInfo');

const getArgvs = () => {
  const commandParams = {};

  Object.keys(process.env)
    .filter((item) => /NEXT\_PUBLIC\_/.test(item))
    .forEach((item) => {
      commandParams[item] = process.env[item];
    });
  console.log(commandParams, 'ccccc');
  return commandParams;
};

module.exports = new Promise((resolve) => {
  const _site = process.env.NEXT_PUBLIC_PLATFORM;
  const isDeploy = process.env.NEXT_PUBLIC_DEPLOY;
  const _argvs = getArgvs();
  const dev = process.env.NODE_ENV !== 'production';

  const _common = siteConfigs[_site].common;

  let _version = `${new Date().getTime()}`;
  if (!dev && !isDeploy) {
    _version = `${getCommitInfo()}&${new Date().getTime()}`;
  }

  const lastParams = {
    ...siteConfigs[_argvs.NEXT_PUBLIC_PLATFORM],
    common: {
      ..._common,
      ..._argvs,
      NEXT_PUBLIC_VERSION: _version
    }
  };
  return resolve(lastParams);
});
