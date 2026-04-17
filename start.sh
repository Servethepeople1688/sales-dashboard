#!/bin/bash
# 快速启动脚本

echo "=== 电商销量对比系统 - 启动脚本 ==="

# 检查Python
if ! command -v python3 &> /dev/null; then
    echo "错误: 未找到Python3，请先安装Python3"
    exit 1
fi

# 检查Node.js
if ! command -v node &> /dev/null; then
    echo "错误: 未找到Node.js，请先安装Node.js"
    exit 1
fi

# 安装后端依赖
echo "安装后端依赖..."
cd backend
pip install -r requirements.txt -q
cd ..

# 安装前端依赖
echo "安装前端依赖..."
cd frontend
npm install
cd ..

# 初始化数据（如果存在示例数据）
if [ -f "samples/sales_data.xlsx" ]; then
    echo "检测到示例数据，正在初始化..."
    cd backend
    python3 init_data.py
    cd ..
fi

echo ""
echo "=== 启动完成 ==="
echo ""
echo "启动方式:"
echo "1. 前后端分离启动（推荐开发模式）:"
echo "   - 后端: cd backend && python app.py"
echo "   - 前端: cd frontend && npm run dev"
echo ""
echo "2. Docker部署:"
echo "   - docker-compose up -d"
echo ""
echo "3. 单独启动后端（前后端一体化）:"
echo "   - cd backend && python app.py"
echo "   - 然后访问 http://localhost:5000"
echo ""
