const express = require('express');
const path = require('path');
const fs = require('fs-extra');
const db = require('../utils/file'); // 引入我们第一步写的工具
const upload = require('../utils/upload'); // 引入我们第二步写的工具

// 删除旧文件函数
function removeOldFile(filePath) {

  if (!filePath) return;

  // URL路径转本地绝对路径
  const fullPath = path.join(
    __dirname,
    '../../',
    filePath
  );

  if (fs.existsSync(fullPath)) {
    fs.removeSync(fullPath);
    console.log('已删除旧文件:', fullPath);
  }
}

// 先实例化一个路由
const router = express.Router();

// 1. 获取影片列表 (GET /api/films:支持搜索与筛选) 
router.get('/', (req, res) => {
  try {
    let films = db.read('films');
    const { title, modelName, type, isRecommend } = req.query;

    // 逻辑筛选
    if (title) {
      films = films.filter(f => f.title.includes(title));
    }
    if (modelName) {
      films = films.filter(f => f.modelName.includes(modelName));
    }
    if (type) {
      films = films.filter(f => f.type.includes(type));
    }
    if (isRecommend !== undefined && isRecommend !== '') {
      const boolRecommend = isRecommend === 'true';
      films = films.filter(f => f.isRecommend === boolRecommend);
    }

    // 返回成功响应，这是给前端的内容
    res.json({
      code: 200,
      message: '查询成功',
      data: films
    });
  } catch (err) {
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
});

// 2. 删除影片 (DELETE /api/films/:id)
router.delete('/:id', (req, res) => {  //:id = 变量占位符
  try {
    const { id } = req.params;  //url携带的参数
    let films = db.read('films');

    // 1. 物理删除：删除该影片对应的存储文件夹
    const storageDir = path.join(__dirname, '../../storage/films/', id);
    if (fs.existsSync(storageDir)) {
      fs.removeSync(storageDir);
    }

    // 2. 数据删除：从 JSON 数组中剔除
    const newFilms = films.filter(f => f.id !== id);
    db.write('films', newFilms);

    res.json({ code: 200, message: '影片及其附件已成功删除' });
  } catch (err) {
    res.status(500).json({ code: 500, message: '删除失败' });
  }
});

// 3. 新增影片 (POST /api/films)

// upload.fields(...)：一个multer的文件解析器，解析前端 FormData 里的文件数据
//
// 例如前端：
// formData.append("cover", file)
// formData.append("video", file)
// formData.append("stills", file)
//
// fields 里的 name 要和前端 append 的字段名一致
//
// multer 解析后会：
// 1. 自动把文件保存到硬盘（storage 配置的目录）
// 2. 自动生成文件信息对象
// 3. 按字段名分类挂到 req.files 上
//
// 最终 req.files 大概长这样：
// req.files = {
//   cover: [ { filename, originalname, mimetype... } ],
//   video: [ {...} ],
//   stills: [ {...}, {...} ]
// }
//
// 注意：
// 即使 maxCount:1，multer 也依然会用数组保存
// 所以要：files.cover[0]

router.post('/:id', upload.fields([
  { name: 'cover', maxCount: 1 },
  { name: 'videos', maxCount: 10 },
  { name: 'stills', maxCount: 20 } // 对应前端 formData.append("stills", ...)
]), (req, res) => {
  try {
    const films = db.read('films');

    // 直接获取前端传过来的 ID
    const { id } = req.params;

    // 处理文件路径映射
    const files = req.files || {}
    const assets = {
      cover: files.cover
        ? {
          url: `/storage/films/${id}/${files.cover[0].filename}`,
          size: files.cover[0].size
        }
        : { url: '', size: 0 },

      videos: files.videos
        ? files.videos.map(f => ({
          url: `/storage/films/${id}/${f.filename}`,
          size: f.size
        }))
        : [],

      stills: files.stills
        ? files.stills.map(f => ({
          url: `/storage/films/${id}/${f.filename}`,
          size: f.size
        }))
        : []
    }

    // 构造新对象 (数据清洗)
    const newFilm = {
      id,
      title: req.body.title || '未命名影片',
      modelName: req.body.modelName || '',
      type: req.body.type || '',
      // 处理标签：前端传的是字符串 "A, B"，转为数组
      tags: req.body.tags ? req.body.tags.split(/[,，]/).map(s => s.trim()).filter(Boolean) : [],
      desc: req.body.desc || '',
      createTime: req.body.createTime || new Date().toISOString().split('T')[0],
      isRecommend: req.body.isRecommend === 'on' || req.body.isRecommend === 'true',
      assets
    };

    // 写入数据库
    films.unshift(newFilm);
    db.write('films', films);

    res.json({ code: 200, message: '新增成功', data: newFilm });
  } catch (err) {
    console.error('新增失败:', err);
    res.status(500).json({ code: 500, message: '服务器新增失败' });
  }
});


// 4. 修改影片 (PUT /api/films/:id)
router.put('/:id', upload.fields([
  { name: 'cover', maxCount: 1 },
  { name: 'videos', maxCount: 10 },
  { name: 'stills', maxCount: 20 }
]), (req, res) => {
  try {
    const { id } = req.params;
    const films = db.read('films');
    const index = films.findIndex(f => f.id === id);

    if (index === -1) return res.status(404).json({ code: 404, message: '影片不存在' });

    const oldFilm = films[index];
    const files = req.files || {};

    // 文件处理逻辑：有新传的用新的（并删除旧文件），没新传则保留旧文件
    // 封面
    let coverPath = oldFilm.assets.cover;
    let coverSize = oldFilm.assets.cover?.size || 0;

    if (files.cover) {
      removeOldFile(oldFilm.assets.cover?.url)

      coverPath = {
        url: `/storage/films/${id}/${files.cover[0].filename}`,
        size: files.cover[0].size
      }
    }

    // 视频
    let videosPath = oldFilm.assets.videos || [];

    if (files.videos && files.videos.length > 0) {

      // 删除旧视频
      (oldFilm.assets.videos || []).forEach(item => {
        removeOldFile(item.url);
      });

      // 保存新视频
      videosPath = files.videos.map(f => ({
        url: `/storage/films/${id}/${f.filename}`,
        size: f.size
      }));
    }

    // 图集
    let stillsPath = oldFilm.assets.stills || []
    if (files.stills && files.stills.length > 0) {

      // 删除旧图
      ; (oldFilm.assets.stills || []).forEach(item => {
        removeOldFile(item.url)
      })

      stillsPath = files.stills.map(f => ({
        url: `/storage/films/${id}/${f.filename}`,
        size: f.size
      }))
    }

    // 最终资源对象
    const assets = {
      cover: coverPath,
      videos: videosPath,
      stills: stillsPath
    };

    // 2. 更新对象
    const updatedFilm = {
      ...oldFilm, // 保留 ID 等不变量
      title: req.body.title || oldFilm.title,
      modelName: req.body.modelName || oldFilm.modelName,
      type: req.body.type || oldFilm.type,
      tags: req.body.tags ? req.body.tags.split(/[,，]/).map(s => s.trim()).filter(Boolean) : oldFilm.tags,
      desc: req.body.desc || oldFilm.desc,
      createTime: req.body.createTime || oldFilm.createTime,
      isRecommend: req.body.isRecommend === 'on' || req.body.isRecommend === 'true',
      assets
    };

    // 3. 保存
    films[index] = updatedFilm;
    db.write('films', films);

    res.json({ code: 200, message: '修改成功' });
  } catch (err) {
    console.error('修改失败:', err);
    res.status(500).json({ code: 500, message: '服务器修改失败' });
  }
});

module.exports = router;