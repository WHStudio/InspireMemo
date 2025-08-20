# 灵笺 InspireMemo API文档

## 1. 概述

**基础信息：**

- 基础URL: `http://localhost:8000/api/v1`
- 数据格式: JSON
- 认证方式: JWT Bearer Token
- 关键配置: backend/manifest/config/config.yaml

## 2. 通用响应格式

所有API响应均采用统一格式：

```json
{
    "code": 0,
    "message": "OK",
    "data": {} // 部分情况下为null
}
```

## 3. 用户管理

### 3.1 用户注册

**接口地址：** `POST /user/register`

**请求参数：**

```json
{
    "user_name": "test10",    // 用户名，4~20位
    "password1": "QWER@@123456qwer",  // 密码必须为6~18位且包含大小写字母、数字和特殊字符
    "password2": "QWER@@123456qwer"   // 确认密码
}
```

**响应示例：**

```json
{
    "code": 0,
    "message": "OK",
    "data": {
        "user_uuid": "ac60e397-97b8-400e-b89c-57c6fac25e46",
        "user_name": "test10",
        "created_at": "2025-08-17 10:52:56"
    }
}
{
    "code": 50,
    "message": "用户已存在",
    "data": null
}
{
    "code": 51,
    "message": "密码必须为6~18位且包含大小写字母、数字和特殊字符",
    "data": null
}
{
    "code": 51,
    "message": "两次密码不一致",
    "data": null
}
```

### 3.2 用户登录

必须在backend/manifest/config/config.yaml中配置`jwt.secret`和`expire`

也可在backend/internal/consts/consts.go中配置JWT相关常量

**接口地址：** `POST /user/login`

**请求参数：**

```json
{
    "user_name": "test10",
    "password": "QWER@@123456qwer"
}
```

**响应示例：**

```json
{
    "code": 0,
    "message": "OK",
    "data": {
        "token": "eyJhbGc...mS0MOSC4"
    }
}
{
    "code": 50,
    "message": "用户不存在或密码错误",
    "data": null
}
```

### 3.3 获取用户信息

**接口地址：** `GET /account/profile`

**请求头：**

```http
Authorization: Bearer {token}
```

**响应示例：**

```json
{
    "code": 0,
    "message": "OK",
    "data": {
        "user_uuid": "ac60e397-97b8-400e-b89c-57c6fac25e46",
        "user_name": "test10",
        "created_at": "2025-08-17 10:52:56"
    }
}
Forbidden{
    "error": "Token无效或已过期，请重新登录"
}
Unauthorized{
    "error": "请提供Authorization: Bearer {token}"
}
```

### 3.4 修改密码

**接口地址：** `POST /account/changepwd`

**请求头：**

```http
Authorization: Bearer {token}
```

**请求参数：**

```json
{
    "password1": "QWER@@123456qwer",  // 密码必须为6~18位且包含大小写字母、数字和特殊字符
    "password2": "QWER@@123456qwer"   // 确认密码
}
```

**响应示例：**

```json
{
    "code": 0,
    "message": "OK",
    "data": null
}
{
    "code": 51,
    "message": "密码必须为6~18位且包含大小写字母、数字和特殊字符",
    "data": null
}
{
    "code": 51,
    "message": "两次密码不一致",
    "data": null
}
```

## 4. 笔记本管理

### 4.1 创建笔记本

**接口地址：** `POST /notebook`

**请求头：**

```http
Authorization: Bearer {token}
```

**请求参数：**

```json
{
    "notebook_name": "测试笔记本10-1" // 最多20字
}
```

**响应示例：**

```json
{
    "code": 0,
    "message": "OK",
    "data": {
        "notebook_uuid": "83b35f46-922f-48f7-be46-03b43a9530ab",
        "notebook_name": "测试笔记本10-1",
        "created_at": "2025-08-17 11:06:12"
    }
}
```

### 4.2 获取笔记本列表（创建时间逆序）

**接口地址：** `GET /notebook`

**请求头：**

```http
Authorization: Bearer {token}
```

**请求示例：**

```http
GET /notebook
```

**响应示例：**

```json
{
    "code": 0,
    "message": "OK",
    "data": {
        "list": [
            {
                "notebook_uuid": "ce958615-84f9-40a4-95b9-2901b00da20f",
                "notebook_name": "测试笔记本10-3",
                "created_at": "2025-08-17 11:06:58",
                "updated_at": "2025-08-17 11:06:58"
            },
            {
                "notebook_uuid": "1a4fb06c-cecf-46f8-aaea-268815ec2fc6",
                "notebook_name": "测试笔记本10-2",
                "created_at": "2025-08-17 11:06:56",
                "updated_at": "2025-08-17 11:06:56"
            },
            {
                "notebook_uuid": "879050a7-bed8-4c6b-9246-d14d3fca3738",
                "notebook_name": "测试笔记本10-1",
                "created_at": "2025-08-17 11:06:32",
                "updated_at": "2025-08-17 11:06:32"
            },
            {
                "notebook_uuid": "83b35f46-922f-48f7-be46-03b43a9530ab",
                "notebook_name": "测试笔记本10-1",
                "created_at": "2025-08-17 11:06:12",
                "updated_at": "2025-08-17 11:06:12"
            }
        ],
        "total": 4
    }
}
```

### 4.3 获取笔记本详情

**接口地址：** `GET /notebook/{notebook_uuid}`

**请求头：**

```http
Authorization: Bearer {token}
```

**响应示例：**

```json
{
    "code": 0,
    "message": "OK",
    "data": {
        "notebook_uuid": "1a4fb06c-cecf-46f8-aaea-268815ec2fc6",
        "notebook_name": "测试笔记本10-2",
        "created_at": "2025-08-17 11:06:56",
        "updated_at": "2025-08-17 11:06:56"
    }
}
{
    "code": 50,
    "message": "笔记本不存在或无权访问",
    "data": null
}
```

### 4.4 更新笔记本名称

**接口地址：** `POST /notebook/{notebook_uuid}`

**请求头：**

```http
Authorization: Bearer {token}
```

**请求参数：**

```json
{
    "notebook_name": "测试笔记本10-1-1"
}
```

**响应示例：**

```json
{
    "code": 0,
    "message": "OK",
    "data": {
        "notebook_uuid": "879050a7-bed8-4c6b-9246-d14d3fca3738",
        "notebook_name": "测试笔记本10-1-1",
        "created_at": "2025-08-17 11:06:32",
        "updated_at": "2025-08-17 11:09:01"
    }
}
```

### 4.5 删除笔记本（软删除，后台自动处理，并自动取消关联内含的笔记）

**接口地址：** `DELETE /notebook/{notebook_uuid}`

**请求头：**

```http
Authorization: Bearer {token}
```

**响应示例：**

```json
{
    "code": 0,
    "message": "OK",
    "data": null
}
```

## 5. 笔记管理

### 5.1 创建笔记

**接口地址：** `POST /note`

**请求头：**

```http
Authorization: Bearer {token}
```

**请求参数：**

```json
{
    "note_title": "测试笔记10-1", // 最多50字
    "note_content": "# 标题\n\n这是笔记内容，支持**Markdown**格式。",
    "notebook_uuid": "" // 置空表示暂不关联到笔记本中
}
```

**响应示例：**

```json
{
    "code": 0,
    "message": "OK",
    "data": {
        "note_uuid": "f4b5f9ed-6e93-431a-b31a-43cd6982b8b5",
        "note_title": "测试笔记10-1",
        "created_at": "2025-08-17 11:21:16"
    }
}
{
    "code": 50,
    "message": "笔记本不存在或无权访问",
    "data": null
}
```

### 5.2 获取笔记列表（更新时间逆序）

**接口地址：** `GET /note`

**请求头：**

```http
Authorization: Bearer {token}
```

**请求示例：**

```http
GET /note
```

**响应示例：**

```json
{
    "code": 0,
    "message": "OK",
    "data": {
        "list": [
            {
                "note_uuid": "2d747765-ce78-446e-b43b-47e0dbb3a8f1",
                "note_title": "测试笔记10-4",
                "notebook_uuid": "",
                "created_at": "2025-08-17 11:23:11",
                "updated_at": "2025-08-17 11:23:11"
            },
            {
                "note_uuid": "c0749f0f-e3b6-4302-847e-64e067d3affb",
                "note_title": "测试笔记10-3",
                "notebook_uuid": "83b35f46-922f-48f7-be46-03b43a9530ab",
                "created_at": "2025-08-17 11:22:47",
                "updated_at": "2025-08-17 11:22:47"
            },
            {
                "note_uuid": "faf352c8-ba48-4b63-9afc-3ede87e812bf",
                "note_title": "测试笔记10-2",
                "notebook_uuid": "83b35f46-922f-48f7-be46-03b43a9530ab",
                "created_at": "2025-08-17 11:22:34",
                "updated_at": "2025-08-17 11:22:34"
            },
            {
                "note_uuid": "f4b5f9ed-6e93-431a-b31a-43cd6982b8b5",
                "note_title": "测试笔记10-1",
                "notebook_uuid": "",
                "created_at": "2025-08-17 11:21:16",
                "updated_at": "2025-08-17 11:21:16"
            },
            {
                "note_uuid": "1a297156-b6b2-476c-a939-4d8e6a542866",
                "note_title": "测试笔记1-4-3",
                "notebook_uuid": "",
                "created_at": "2025-08-17 11:17:28",
                "updated_at": "2025-08-17 11:19:15"
            }
        ],
        "total": 5
    }
}
```

### 5.3 获取笔记详情

**接口地址：** `GET /note/{note_uuid}`

**请求头：**

```http
Authorization: Bearer {token}
```

**响应示例：**

```json
{
    "code": 0,
    "message": "OK",
    "data": {
        "note_uuid": "f4b5f9ed-6e93-431a-b31a-43cd6982b8b5",
        "note_title": "测试笔记10-1",
        "note_content": "# 标题\n\n这是笔记内容，支持**Markdown**格式。",
        "notebook_uuid": "",
        "created_at": "2025-08-17 11:21:16",
        "updated_at": "2025-08-17 11:21:16"
    }
}
{
    "code": 0,
    "message": "OK",
    "data": {
        "note_uuid": "faf352c8-ba48-4b63-9afc-3ede87e812bf",
        "note_title": "测试笔记10-2",
        "note_content": "# 标题\n\n这是笔记内容，支持**Markdown**格式。",
        "notebook_uuid": "83b35f46-922f-48f7-be46-03b43a9530ab",
        "created_at": "2025-08-17 11:22:34",
        "updated_at": "2025-08-17 11:22:34"
    }
}
{
    "code": 50,
    "message": "笔记不存在或无权访问",
    "data": null
}
```

### 5.4 更新笔记

**接口地址：** `POST /note/{note_uuid}`

**请求头：**

```http
Authorization: Bearer {token}
```

**请求参数：**

```json
{
    "note_title": "测试笔记10-1-1",
    "note_content": "# 标题\n\n这是笔记内容，支持**Markdown**格式。",
    "notebook_uuid": "1a4fb06c-cecf-46f8-aaea-268815ec2fc6"
}
{
    "note_title": "测试笔记10-2-1",
    "note_content": "# 标题\n\n这是笔记内容，支持**Markdown**格式。",
    "notebook_uuid": "" // 置空表示解除绑定
}
```

**响应示例：**

```json
{
    "code": 0,
    "message": "OK",
    "data": {
        "note_uuid": "f4b5f9ed-6e93-431a-b31a-43cd6982b8b5",
        "note_title": "测试笔记10-1-1",
        "created_at": "2025-08-17 11:21:16",
        "updated_at": "2025-08-17 11:27:25"
    }
}
{
    "code": 0,
    "message": "OK",
    "data": {
        "note_uuid": "faf352c8-ba48-4b63-9afc-3ede87e812bf",
        "note_title": "测试笔记10-2-1",
        "created_at": "2025-08-17 11:22:34",
        "updated_at": "2025-08-17 11:28:13"
    }
}
```

### 5.5 删除笔记（软删除，后台自动处理）

**接口地址：** `DELETE /note/{note_uuid}`

**请求头：**

```http
Authorization: Bearer {token}
```

**响应示例：**

```json
{
    "code": 0,
    "message": "OK",
    "data": null
}
{
    "code": 50,
    "message": "笔记不存在或无权访问",
    "data": null
}
```

## 6. AI功能

### 6.1 AI润色

**接口地址：** `POST /ai/chat`

**请求头：**

```http
Authorization: Bearer {token}
```

**请求参数：**

```json
{
    "user_message":"介绍你自己" // 用户发送的Prompt
}
```

**响应示例：**

```json
{
    "code": 0,
    "message": "OK",
    "data": {
        "ai_message": "你好！我是...有什么我可以帮你的吗？随时问我哦！"
    }
}
```

## 7. 其他

### 7.1 健康检查

**接口地址：** `GET /health`

**响应示例：**

```json
{
    "status": "ok"
}
```
