// routes/settings.js

const express = require('express')
const db = require('../utils/file')

// 实例化路由
const router = express.Router()

/* =========================
   GET /api/settings
   获取系统设置
========================= */
router.get('/', (req, res) => {

  try {

    // 读取 settings.json
    const settings = db.read('settings')

    // 返回数据
    res.json({
      code: 200,
      message: '获取系统设置成功',

      data: settings
    })

  } catch (err) {

    console.log(err)

    res.status(500).json({
      code: 500,
      message: '服务器错误'
    })
  }
})

/* =========================
   PUT /api/settings
   保存系统设置
========================= */
router.put('/', (req, res) => {

  try {

    const oldSettings = db.read('settings')
    const body = req.body || {}

    // =========================
    // limit（支持局部更新）
    // =========================
    const limit = {
      recommendLimit:
        body.limit?.recommendLimit ?? oldSettings.limit.recommendLimit,

      libraryLimit:
        body.limit?.libraryLimit ?? oldSettings.limit.libraryLimit
    }

    // =========================
    // category（整体替换逻辑）
    // =========================
    const category = {

      type:
        Array.isArray(body.category?.type)
          ? body.category.type
          : oldSettings.category.type,

      tag:
        body.category?.tag && typeof body.category.tag === 'object'
          ? body.category.tag
          : oldSettings.category.tag
    }

    // =========================
    // account（局部更新）
    // =========================
    const account = {
      username:
        body.account?.username ?? oldSettings.account.username,

      password:
        body.account?.password ?? oldSettings.account.password
    }

    // =========================
    // system（只读，禁止前端覆盖）
    // =========================
    const system = {
      version: oldSettings.system.version,
      lastUpdate: oldSettings.system.lastUpdate
    }

    // =========================
    // 合并最终数据
    // =========================
    const newSettings = {
      ...oldSettings,
      limit,
      category,
      account,
      system
    }

    db.write('settings', newSettings)

    res.json({
      code: 200,
      message: '保存成功',
      data: newSettings
    })

  } catch (err) {

    console.error('settings保存失败:', err)

    res.status(500).json({
      code: 500,
      message: '服务器保存失败'
    })
  }
})

module.exports = router