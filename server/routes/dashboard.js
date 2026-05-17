// routes/dashboard.js

const express = require('express')
const fs = require('fs-extra');
const path = require('path')
const db = require('../utils/file'); // 引入读取工具

const filePath = path.join(__dirname, '../../data/films.json')

// 实例化一个路由
const router = express.Router()

// GET /api/dashboard 获取控制台统计数据
router.get('/', (req, res) => {

  try {

    // 获取全部影片数据
    let films = db.read('films');

    // 顶部统计卡片
    // 总影片数
    const total = films.length

    // 推荐影片数: 统计 isRecommend 为 true 的数量
    const recommend = films.filter(item => item.isRecommend).length

    // 标签数量（去重）
    // flatMap：把所有 tags 合并成一个数组
    const allTags = films.flatMap(item => item.tags || [])
    // Set 自动去重
    const tagNum = new Set(allTags).size

    // 存储占用: 获取文件存储信息
    const storage = films.reduce((sum, item) => {

      const coverSize = item.assets?.cover?.size || 0;
      const videoSize = item.assets?.video?.size || 0;

      const stillsSize = (item.assets?.stills || [])
        .reduce((s, img) => s + (img.size || 0), 0);

      return sum + coverSize + videoSize + stillsSize;

    }, 0) / 1024 / 1024;

    const storageMB = storage.toFixed(2);

    // 分类统计（给图表）
    const tagMap = {}
    films.forEach(item => {
      if (!item.tags) return
      const tags = item.tags

      tags.forEach(t => {
        const key = t.trim()
        if (!key) return
        tagMap[key] = (tagMap[key] || 0) + 1
      })
    })

    const tags = tagMap

    // 最近上传: 按 createTime 倒序最新的排前面
    const recent = [...films]
      .sort((a, b) => {

        // 转时间戳比较
        return new Date(b.createTime) - new Date(a.createTime)

      })
      .slice(0, 5) // 只取前5条
      .map(item => ({

        // 只返回前端需要的数据
        id: item.id,

        title: item.title,

        modelName: item.modelName,

        createTime: item.createTime,

        cover: item.assets?.cover?.url || '',

        isRecommend: item.isRecommend
      }))


    // 返回数据
    res.json({
      code: 200,
      message: '获取控制台数据成功',

      data: {
        // 顶部统计
        stats: {
          total,
          recommend,
          tagNum: tagNum,
          storage: storageMB
        },
        // 图表数据
        tags,
        // 最近上传
        recent
      }
    })

  } catch (err) {

    console.log(err)

    res.status(500).json({
      code: 500,
      message: '服务器错误'
    })
  }
})

module.exports = router