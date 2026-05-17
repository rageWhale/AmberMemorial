const express = require('express'); // Express：Node.js 最常用的后端框架

const path = require('path');

const cors = require('cors');  // 解决“浏览器跨域限制”

const app = express(); // 创建一个服务器实例


// 允许跨域访问
app.use(cors());

// 1. 中间件配置 (请求到达接口前，会先经过这些中间件处理)

app.use(express.json());
// 自动解析前端发送的 JSON 数据
// 解析后可通过 req.body 获取

app.use(express.urlencoded({ extended: true }));
// 自动解析传统 form 表单数据
// 解析后同样挂到 req.body


// 2. 静态资源托管 (让浏览器可以访问 storage 文件夹里的文件)

app.use(
  '/storage',
  express.static(path.join(__dirname, '../storage'))
);

app.use('/web', express.static(path.join(__dirname, '../web')));

app.use('/admin', express.static(path.join(__dirname, '../admin')));

app.use('/lib', express.static(path.join(__dirname, '../lib')));

// 3.1 引入并挂载films接口路由
const filmRouter = require('./routes/films');
app.use('/api/films', filmRouter); // 所有的 films 接口都以 /api/films 开头

// 3.2 引入并挂载dashboard接口路由
const dashboardRouter = require('./routes/dashboard');
app.use('/api/dashboard', dashboardRouter); // 所有的 dashboard 接口都以 /api/dashboard 开头

// 3.3 引入并挂载banners接口路由
const bannerRouter = require('./routes/banners')
app.use('/api/banners', bannerRouter)

// 3.4 引入并挂载settings接口路由
const settingsRouter = require('./routes/settings')
app.use('/api/settings', settingsRouter)

// 4. 启动服务器
const PORT = 3000;

app.listen(PORT, () => {
  // 启动后会一直监听前端发来的请求
  console.log("success!");
  console.log("Server is running on http://localhost:3000")
});