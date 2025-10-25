# CNPM 安装和使用说明

## 什么是 CNPM？

CNPM 是淘宝团队提供的 npm 镜像，可以加速 npm 包的下载速度，特别适合中国大陆用户使用。

## 安装 CNPM

### 方法一：使用 npm 安装 cnpm
```bash
npm install -g cnpm --registry=https://registry.npmmirror.com
```

### 方法二：直接使用淘宝镜像
```bash
npm config set registry https://registry.npmmirror.com
```

## 验证安装

```bash
cnpm --version
```

## 使用 CNPM

CNPM 的使用方法与 npm 完全相同，只需要将 `npm` 替换为 `cnpm`：

```bash
# 安装依赖
cnpm install

# 安装全局包
cnpm install -g package-name

# 运行脚本
cnpm run dev
cnpm run build

# 发布包
cnpm publish
```

## 项目中使用 CNPM

本项目已经配置为使用 cnpm，所有脚本命令都已更新：

- `cnpm run install-all` - 安装所有依赖
- `cnpm run dev` - 启动开发服务器
- `cnpm run server` - 启动后端服务器
- `cnpm run client` - 启动前端服务器

## 常见问题

### Q: 如果系统没有安装 cnpm 怎么办？
A: 可以临时使用 npm 命令，或者先安装 cnpm：
```bash
npm install -g cnpm --registry=https://registry.npmmirror.com
```

### Q: cnpm 和 npm 可以混用吗？
A: 可以，但建议在同一个项目中保持一致性。

### Q: 如何切换回 npm？
A: 将项目中的所有 `cnpm` 替换为 `npm` 即可。

## 其他镜像源

如果 cnpm 速度仍然较慢，可以尝试其他镜像：

```bash
# 华为云镜像
npm config set registry https://repo.huaweicloud.com/repository/npm/

# 腾讯云镜像
npm config set registry https://mirrors.cloud.tencent.com/npm/

# 中科大镜像
npm config set registry https://npmreg.proxy.ustclug.org/
```

## 恢复官方源

如果需要恢复 npm 官方源：
```bash
npm config set registry https://registry.npmjs.org/
```
