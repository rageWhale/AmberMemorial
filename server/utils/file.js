// 这是一个对 JSON 文件进行统一读写封装的本地数据库模块，
// 用来实现数据的持久化存储，并自动处理文件创建、读取、写入以及异常容错等操作。

const fs = require('fs-extra');
const path = require('path');

// 找到 data 目录的绝对路径
const DATA_DIR = path.join(__dirname, '../../data');

/**
 * 封装 JSON 文件的读写操作
 */
const db = {

  // 读取指定的 JSON 文件
  read(fileName) {
    const filePath = path.join(DATA_DIR, `${fileName}.json`);  // 拼接
    try {
      // 如果文件不存在，创建文件，并写入一个[]
      if (!fs.existsSync(filePath)) {
        fs.writeJsonSync(filePath, [], { spaces: 2 });
        return [];
      }
      return fs.readJsonSync(filePath);
    } catch (err) {
      console.error(`[DB Error] 读取 ${fileName} 失败:`, err);
      return [];
    }
  },

  // 写入数据到指定的 JSON 文件
  // @param {string} fileName 文件名 @param {Array|Object} data 要写入的数据
  write(fileName, data) {
    const filePath = path.join(DATA_DIR, `${fileName}.json`);
    try {
      fs.writeJsonSync(filePath, data, { spaces: 2 });
      return true;
    } catch (err) {
      console.error(`[DB Error] 写入 ${fileName} 失败:`, err);
      return false;
    }
  }
};

module.exports = db;