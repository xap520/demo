try {
  const _argvString = process.env.npm_config_argv;
  const argvs = JSON.parse(_argvString);
  const isCi = argvs.original.includes('--deploy');

  if (!isCi) {
    require('husky').install();
  } else {
    console.log('不需要husky');
  }
} catch (error) {
  console.log(error);
}
