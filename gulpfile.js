const gulp = require('gulp');
const { series } = gulp;
const env = require('gulp-env');
const run = require('gulp-run');
// const { deleteAsync } = require('del');

/* 
开发模式代码，本地运行dev环境
*/
const runServer = async (cb) => {
  const { green } = await import('yoctocolors');
  console.log(green(`************本地开发模式调用${process.env.NEXT_PUBLIC_APIENV}接口`));

  run(
    `cross-env runLocal=true NODE_ENV=development env-cmd -e ${process.env.NEXT_PUBLIC_APIENV},common -r ./env-cmdrc.js node server.js`,
    {
      verbosity: 3
    }
  ).exec();

  cb();
  console.log(
    green(`************本地开发模式调用${process.env.NEXT_PUBLIC_APIENV}接口---启动完成`)
  );
};

/* 
打包生产模式代码
*/
const build = async (cb) => {
  const { green } = await import('yoctocolors');
  run(
    `cross-env NODE_ENV=production env-cmd -e ${process.env.NEXT_PUBLIC_APIENV},common -r ./env-cmdrc.js next build`,
    {
      verbosity: 3
    }
  ).exec();
  cb();
  console.log(
    green(
      `************${process.env.NEXT_PUBLIC_PLATFORM}生产模式打包，调用${process.env.NEXT_PUBLIC_APIENV}接口`
    )
  );
};
/* 
生产模式代码，本地运行dev环境
*/
const runStart = async (cb) => {
  const { green } = await import('yoctocolors');
  console.log(
    green(
      `************${process.env.NEXT_PUBLIC_PLATFORM}本地生产模式调用${process.env.NEXT_PUBLIC_APIENV}接口`
    )
  );

  run(
    `cross-env NODE_ENV=production hasBuild=true env-cmd -e ${process.env.NEXT_PUBLIC_APIENV},common -r ./env-cmdrc.js node server.js`,
    {
      verbosity: 3
    }
  ).exec();
  cb();
  console.log(
    green(
      `************${process.env.NEXT_PUBLIC_PLATFORM}本地生产模式调用${process.env.NEXT_PUBLIC_APIENV}接口---启动完成`
    )
  );
};

// /*
// 导出静态htmldev环境代码
// */
// const exportDev = (cb) => {
//   run(
//     `cross-env NODE_ENV=production env-cmd -e dev,common -r ./env-cmdrc.js next build && next export`,
//     {
//       verbosity: 3
//     }
//   ).exec();
//   cb();
//   console.log(green('************静态导出html结束'));
// };

/* 
获取命令行参数
*/
const getArgvs = () => {
  const srgvs = process.argv
    .filter((item) => item.indexOf('=') !== -1)
    .map((o) => o.replace('--', ''));
  const targetObj = {};
  srgvs.forEach((item) => {
    const key = item.split('=')[0].toUpperCase();
    const value = item.split('=')[1];
    targetObj[`NEXT_PUBLIC_${key}`] = value;
  });
  return targetObj;
};
/* 
  获取命令行参数并添加至env任务
  */
const argv = async (cb) => {
  const { green } = await import('yoctocolors');
  const argvs = getArgvs();
  env.set(argvs);
  console.log(green(`************设置命令行参数：${JSON.stringify(argvs)}`));
  cb();
};
/* 
删除bnext
*/
const delBnext = async (cb) => {
  const { deleteAsync } = await import('del');
  const { green } = await import('yoctocolors');
  console.log(process.env.NEXT_PUBLIC_PLATFORM, 'qqqqqqqqqqq');
  await deleteAsync([`build/.${process.env.NEXT_PUBLIC_PLATFORM}`]);
  cb();
  console.log(green(`************删除上一次打包文件`));
};
/* 
搜集生产部署所需文件任务
*/
const copyFilesToDist = async (cb) => {
  const { deleteAsync } = await import('del');
  const { green } = await import('yoctocolors');
  // run(
  //   `cross-env NODE_ENV=production env-cmd -e dev,common -r ./env-cmdrc.js copy-files-from-to`,
  //   {
  //     verbosity: 3
  //   }
  // ).exec();
  const platform = process.env.NEXT_PUBLIC_PLATFORM;
  const targetFolder = `dist/${platform}`;
  await deleteAsync([`${targetFolder}`]);

  // const configList = ['deployConfig/**/*'];
  // gulp.src(configList).pipe(gulp.dest(`${_nextFolder}`));

  const sourceFiles = [
    `build-${platform}/standalone/**/*`

    // `build/.${platform}/**/*`,

    // 'public/**/*',
    // 'config/**/*',
    // 'gulpfile.js',
    // 'yarn.lock',
    // 'env-cmdrc.js',
    // 'server.js',
    // 'ecosystem.config.js',
    // 'commitInfo.js',
    // 'prepare.js'
  ];
  gulp.src(sourceFiles).pipe(gulp.dest(`${targetFolder}`));
  gulp.src('public/**/*').pipe(gulp.dest(`${targetFolder}/public`));
  gulp
    .src(`build-${platform}/static/**/*`)
    .pipe(gulp.dest(`${targetFolder}/build-${platform}/static`));

  // gulp.src(sourceFiles, { base: './' }).pipe(gulp.dest(`${_nextFolder}`));
  cb();
  console.log(green(`复制${_nextFolder}生产部署所需文件`));
};

/* 
npm启动pm2,测试环境,
*/
const pm2Start = async (cb) => {
  const { green } = await import('yoctocolors');
  run(
    `cross-env NODE_ENV=production env-cmd -e ${process.env.NEXT_PUBLIC_APIENV},common -r ./env-cmdrc.js pm2 start ./ecosystem.config.js --env production`,
    {
      verbosity: 3
    }
  ).exec();
  cb();
  console.log(
    green(`************pm2启动，生产模式调用${process.env.NEXT_PUBLIC_APIENV}接口`)
  );
};

// /*
// sh启动pm2,测试环境,
// */
// const runShPm2Dev = (cb) => {
//   run(`bash pm2_cluster.sh start dev`, {
//     verbosity: 3
//   }).exec();
//   cb();
// };
/* 
sh启动pm2,生产环境,
*/
// const runShPm2Prod = (cb) => {
//   run(`bash pm2_cluster.sh start prod`, {
//     verbosity: 3
//   }).exec();
//   cb();
// };

const actions = {
  server: 'server',
  build: 'build',
  start: 'start',
  pm2Start: 'pm2Start',
  copy: 'copy'
};

/* 
根据参数执行任务
*/
const getTask = () => {
  const argvs = getArgvs();

  if (argvs.NEXT_PUBLIC_ACTION === actions.server) {
    return series(argv, runServer);
  }
  if (argvs.NEXT_PUBLIC_ACTION === actions.build) {
    return series(argv, delBnext, build);
  }
  if (argvs.NEXT_PUBLIC_ACTION === actions.start) {
    return series(argv, runStart);
  }
  if (argvs.NEXT_PUBLIC_ACTION === actions.pm2Start) {
    return series(argv, pm2Start);
  }

  if (argvs.NEXT_PUBLIC_ACTION === actions.copy) {
    return series(argv, copyFilesToDist);
  }
};
exports['task'] = getTask();

// exports['build'] = series(argv, delBnext, build);
// exports['start'] = series(argv, runStart);

// exports['export:dev'] = series(argv, delBnext, exportDev);

// exports['deploy:files'] = series(argv, copyFilesToDist);
// exports['pm2Start'] = series(argv, pm2Start);
// exports['pm2:sh:dev'] = series(argv, runShPm2Dev);
// exports['pm2:sh:prod'] = series(argv, runShPm2Prod);

