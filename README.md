# 安装volta ，自动切换node版本
# vscode 安装prettier，eslint
# 整个项目文件和文件下命名遵循语义化原则小驼峰命名，组件除外,组件文件夹大写开头
# 项目结构规范
1. 静态资源图片images文件夹说明
   （1） 所有静态资源图片全部放到src/images相应的模块下，不得再有下级目录
2. service文件夹说明
   （1） 所有接口请求方法放到各自模块下，文件名以service结尾，如，getList.servcie.ts
   (2)  全局请求放到global.service.ts 文件夹下，如获取用户信息接口，以及枚举类型数据
3. stores文件夹说明
   （1） 所有store放到各自模块下，文件名以store结尾，如，getList.store.ts
   (2)  全局store放到global.store.ts 文件夹下，如用户信息，以及枚举类型数据
4. components文件夹说明
   （1） 所有公共组件放到外层components下，组件文件夹大写开头，具有语义化
   （2）页面私有组件在相应页面文件夹建componnets文件夹存放
5. utils文件夹说明
   （1） 工具方法存放，按模块存放，文件名需具有语义化
6. hooks文件夹说明
   （1） hooks存放，按模块存放，文件名需具有语义化
7. app目录说明
   该文件夹为pages目录，也就是页面级，页面文件名为page.tsx,Content组件为当前页面内容，示例请看[local]/page.tsx

