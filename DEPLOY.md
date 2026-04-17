# Render部署配置

## 部署到 Render

### 1. 创建 Web Service
1. 登录 [Render](https://render.com/)
2. 创建 New -> Web Service
3. 连接 Git 仓库
4. 配置设置:
   - **Build Command**: `pip install -r backend/requirements.txt && cd frontend && npm install && npm run build`
   - **Start Command**: `cd backend && python app.py`
   - **Plan**: Free

### 2. 环境变量
在 Render 控制台设置:
- `FLASK_ENV`: production
- `FLASK_SECRET_KEY`: 随机密钥字符串

### 3. 访问地址
部署完成后访问: `https://your-service.onrender.com`

## 本地开发

```bash
# 克隆代码
git clone <your-repo>
cd sales-compare

# 初始化数据
cp 用户上传/sales_data.xlsx samples/
cd backend && python init_data.py

# 安装依赖
pip install -r requirements.txt
cd ../frontend && npm install

# 启动后端
cd backend && python app.py

# 新开终端启动前端
cd frontend && npm run dev
```

## Docker 部署

```bash
docker-compose up -d
```
