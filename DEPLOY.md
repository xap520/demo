# 安装volta ，自动切换node版本
# vscode 安装prettier，eslint
# 整个项目文件和文件下命名遵循语义化原则小驼峰命名，组件除外


## 线上部署步骤，最终部署目录为dist目录下各站点文件夹

### 安装pm2 npm install pm2 -g

### pm2 日志需要处理好，如果不处理，日志文件会越来越大，导致机器崩毁。使用pm2-logrotate



1. 安装 pm2 install pm2-logrotate
2. 查看详细的配置，执行命令： pm2 conf pm2-logratate

#### 参数说明
max_size：默认10M，当一个文件的大小超过这个值时，它将会对文件进行分割。可以在最后指定单位，如10G\10M\10K
retain：保留日志文件数量，默认为30个文件日志，当文件数量超过时，自动清理前面的日志文件
compress：是否启用 gzip 压缩处理日志文件，默认为false
dateFormat：日志文件名称格式，默认格式 YYYY-MM-DD_HH-mm-ss。如设置的日志文件名为 out.log，就会自动分割生成 out-YYYY-MM-DD_HH-mm-ss.log 的日志文件。
rotateModule：是否把 pm2 本身的日志文件也进行分割，默认true
workerInterval：检查日志大小的时间间隔，默认30秒，最小值为 1。
rotateInterval：定时执行选择，默认每天午夜0 0 * * * ，（类似于 Linux 中的 cron 定时任务）

# 设置日志文件最大的大小为10KB
pm2 set pm2-logrotate:max_size 10K
# 设置日志保留数量为10个
pm2 set pm2-logrotate:retain 10
# 设置日志文件名称格式
pm2 set pm2-logrotate:dateFormat "YYYY-MM-DD_HH-mm-ss"
# 设置检查日志大小的时间间隔为12个小时(60*60*12)
pm2 set pm2-logrotate:workerInterval 43200
# 如果有设置分割时间的话，使用英文双引号
pm2 set pm2-logrotate:rotateInterval "30 * * * * *"
