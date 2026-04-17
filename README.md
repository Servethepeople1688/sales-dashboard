# 电商数据对比网站 - 销量对比模块

## 项目概述
本项目用于对比单店铺款式销量与全平台款式销量的可视化分析系统。

## 技术栈
- **后端**: Python Flask
- **前端**: Vue3 + Vite + ECharts
- **数据库**: SQLite
- **数据源**: 聚水潭ERP导出的Excel文件

## 目录结构
```
网站项目/销量对比网站/
├── backend/              # 后端代码
│   ├── app.py           # Flask主应用
│   ├── database.py      # 数据库操作
│   ├── models.py        # 数据模型
│   ├── data_processor.py # Excel数据处理
│   └── requirements.txt # Python依赖
├── frontend/            # 前端代码
│   ├── src/
│   │   ├── views/       # 页面组件
│   │   ├── components/ # 公共组件
│   │   ├── api/        # API接口
│   │   └── router/     # 路由配置
│   └── package.json
├── samples/             # 示例数据
└── README.md            # 部署说明
```

## 核心功能

### 1. 用户认证
- 简单账号密码登录
- 5个预置用户
- 用户可自己创建密码

### 2. 数据选择
- 选择店铺
- 选择款式编码
- 查看近10天数据

### 3. 曲线对比
- 橙色曲线：指定店铺指定款式的每日销量
- 蓝色曲线：所有店铺指定款式的每日销量

### 4. 数据更新
- 支持上传新Excel文件更新数据

## 数据字段
- 店铺: 店铺名称
- 订单日期: 日期时间格式
- 款式编码: 商品款式编号
- 销售数量: 数值

## API接口

### 认证接口
- POST /api/auth/login - 用户登录
- POST /api/auth/register - 用户注册
- GET /api/auth/logout - 用户登出

### 数据接口
- GET /api/shops - 获取店铺列表
- GET /api/styles - 获取款式列表
- GET /api/sales/compare - 获取销量对比数据
- POST /api/data/upload - 上传新数据

## 部署方式

### Docker部署
```bash
cd 网站项目/销量对比网站
docker-compose up -d
```

### 手动部署
1. 安装Python依赖: pip install -r backend/requirements.txt
2. 安装Node依赖: cd frontend && npm install
3. 启动后端: cd backend && python app.py
4. 启动前端: cd frontend && npm run dev

## 环境变量
- FLASK_SECRET_KEY: Flask密钥
- DATABASE_PATH: 数据库路径(默认: sales_data.db)
