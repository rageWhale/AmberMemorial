const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');

const storage = multer.diskStorage({

  // destination：决定“文件存哪里”（动态生成目录）
  destination: (req, file, cb) => {

    // req.body：前端formData普通字段（不是文件）
    const filmId = req.params.id

    const dir = path.join(__dirname, '../../storage/films/', filmId);

    fs.ensureDirSync(dir); // 不存在就创建文件夹

    cb(null, dir);
    // cb(null = 没错误, dir = 最终存储路径)
    console.log("保存目录:", dir);
  },

  // filename：决定“文件最终名字”
  filename: (req, file, cb) => {

    // file：multer解析后生成的文件对象（不是req里的原始数据）
    const ext = path.extname(file.originalname);
    // originalname = 用户上传时的原文件名

    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);

    // 测试日志
    console.log('上传文件:', {
      field: file.fieldname,
      name: file.originalname,
      size: file.size
    });

    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
    // file.fieldname = 表单字段名（如cover/video）
  }
});

// fileFilter：文件过滤（决定能不能上传）
const fileFilter = (req, file, cb) => {

  if (file.fieldname === 'videos') {

    if (!file.mimetype.includes('video')) {
      return cb(new Error('只允许上传视频文件！'), false);
      // false = 拒绝上传
    }

  } else {

    if (!file.mimetype.includes('image')) {
      return cb(new Error('只允许上传图片文件！'), false);
    }
  }

  cb(null, true);
  // cb(null = 无错误, true = 允许上传)
};

const upload = multer({
  storage,   // 存储规则
  fileFilter, // 过滤规则
  limits: {
    fileSize: 100 * 1024 * 1024 // 单文件最大100MB
  }
});

console.log("Multer 配置文件已加载"); // 只要启动服务器，这行就该打印
module.exports = upload;