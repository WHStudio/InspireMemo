# 灵笺 InspireMemo

## 1. 项目概况

灵笺(InspireMemo)是一款**AI赋能的云笔记Web应用**，支持基本的账户管理和数据库交互功能，内置智能写作助手Quill，致力于提供舒适的Markdown在线编辑、实时预览和智能写作体验。

本项目的前端采用React + TypeScript，*90%以上代码由AI生成（基于GPT 5和Claude Sonnet 4）*，请注意甄别。

本项目的后端由Golang编写，基于模块化、高性能的国产Go语言开发框架[GoFrame](https://goframe.org.cn/)，与MySQL 8.0数据库进行交互。

## 2. 前端演示

### 2.1 登录和注册

![登录](https://290f154.webp.li/202508210019548.png)

![注册](https://290f154.webp.li/202508210021229.png)

### 2.2 Markdown编辑器

![Markdown编辑器](https://290f154.webp.li/202508210027866.png)

### 2.3 侧边栏

![侧边栏](https://290f154.webp.li/202508210028363.png)

## 3. 后端说明

请移步[API文档](/API%20Document.MD)

## 4. 部署方法

### 4.1 前端

在此之前，确保你已准备Node.js 20环境，并已安装pnpm。

首先，进入`frontend`目录，请修改`.env`，填写你的真实域名。

然后，依次执行`pnpm i`和`pnpm build`，将输出的`dist`目录移动到你的Web服务器目录中即可，例如：`var/www/inspirememo/dist`。

### 4.2 后端

首先，进入`backend`目录，安装Go环境并补齐相关依赖。

然后，执行我们提供的`build.ps1`或`build-all.ps1`脚本（仅限Windows），或者手动执行编译命令`go build -o .\main.exe  .\main.go`，你将得到一份可执行文件。

最后，将上述文件移动到你喜欢的位置，并授予可执行权限，然后复制`backend/manifest/config`目录，形成如下目录结构：

```tree
│─inspirememo-linux        # Linux环境下
│─inspirememo-windows.exe  # Windows环境下
└─manifest
    └─config
        └─config.yaml      # 按需填写相关配置信息
```

在生产环境中，推荐使用`systemd`维护后端核心文件，防止进程意外终止。

### 4.3 数据库

推荐使用Docker Compose方式部署，可以直接复制`database`目录到你喜欢的位置，进入并执行`docker compose up -d`。

### 4.4 反向代理

最简单的方式是使用Caddy，下面是一份参考配置。

```caddy
app.example.com {
  tls example@mail.com
  encode gzip

  @api_preflight {
    method OPTIONS
    path /api/v1*
  }
  handle @api_preflight {
    header Access-Control-Allow-Origin "*"
    header Access-Control-Allow-Methods "GET, POST, PUT, PATCH, DELETE, OPTIONS"
    header Access-Control-Allow-Headers "*"
    respond "" 204
  }

  handle /api/v1* {
    reverse_proxy 127.0.0.1:8000
  }

  handle {
    root * /var/www/inspirememo/dist
    try_files {path} /index.html
    file_server
  }
}
```

## 许可证

该项目基于 Apache-2.0 许可证 - 查看 LICENSE 文件了解详情。
