const express = require('express')
const path = require('path')
const fs = require('fs-extra')
const db = require('../utils/file')
const multer = require('multer')

const router = express.Router()

/* =========================
   Banner存储目录
========================= */
const bannerDir = path.join(
  __dirname,
  '../../storage/banner'
)

/* =========================
   multer配置
========================= */
const storage = multer.diskStorage({

  destination(req, file, cb) {

    // 保证目录存在（防止首次部署报错）
    fs.ensureDirSync(bannerDir)

    cb(null, bannerDir)
  },

  filename(req, file, cb) {

    const ext = path.extname(file.originalname)

    cb(
      null,
      Date.now() +
      '_' +
      Math.random().toString(16).slice(2) +
      ext
    )
  }
})

const upload = multer({ storage })

/* =========================
   GET /api/banners
   获取轮播图
========================= */
router.get('/', (req, res) => {

  try {

    const banners = db.read('banners')

    res.json({
      code: 200,
      message: '获取轮播图成功',
      data: banners
    })

  } catch (err) {

    console.error(err)

    res.status(500).json({
      code: 500,
      message: '服务器错误'
    })
  }
})

/* =========================
   PUT /api/banners
   覆盖式更新Banner
========================= */
router.put(
  '/',
  upload.array('banners', 20),

  (req, res) => {

    try {

      const oldBanners = db.read('banners') || []

      /* =========================
         1. 删除旧图片
      ========================= */
      oldBanners.forEach(item => {

        if (!item.url) return

        const filePath = path.join(
          __dirname,
          '../../',
          item.url
        )

        if (fs.existsSync(filePath)) {
          fs.removeSync(filePath)
        }
      })

      /* =========================
         2. 处理新上传文件
      ========================= */
      const files = req.files || []

      const banners = files.map(file => ({

        id:
          'b_' +
          Date.now() +
          '_' +
          Math.random().toString(16).slice(2),

        url: `/storage/banner/${file.filename}`,

        size: file.size
      }))

      /* =========================
         3. 写入JSON
      ========================= */
      db.write('banners', banners)

      res.json({
        code: 200,
        message: 'Banner更新成功',
        data: banners
      })

    } catch (err) {

      console.error('Banner更新失败:', err)

      res.status(500).json({
        code: 500,
        message: 'Banner更新失败'
      })
    }
  }
)

module.exports = router