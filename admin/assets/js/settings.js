let settingsData = null

// DOM
const homeLimit = document.querySelector("#homeLimit")
const pageLimit = document.querySelector("#pageLimit")

const categoryBox = document.querySelector("#categoryBox")
const addCategoryBtn = document.querySelector("#addCategory")

const adminUsername = document.querySelector("#adminUsername")
const adminPassword = document.querySelector("#adminPassword")
const adminRePassword = document.querySelector("#adminRePassword")

/* =========================
   初始化
========================= */
async function initSettings() {

  try {

    const res = await axios.get("/api/settings")

    settingsData = res.data

    renderSettings(settingsData)

  } catch (err) {

    console.error(err)
    myAlert(false, "系统配置加载失败")
  }
}

initSettings()

/* =========================
   回显基础数据
========================= */
function renderSettings(data) {

  // limit
  homeLimit.value = data.limit.recommendLimit
  pageLimit.value = data.limit.libraryLimit

  // account
  adminUsername.value = data.account.username
  adminPassword.value = data.account.password

  // system
  document.querySelector("#lastUpdate").innerText =
    data.system.lastUpdate

  // category
  renderCategory(data.category)
}

/* =========================
   渲染分类（核心）
========================= */
function renderCategory(category) {

  categoryBox.innerHTML = ""

  const types = category.type || []
  const tags = category.tag || {}

  types.forEach(type => {

    const tagStr = (tags[type] || []).join(",")

    const html = `
      <div class="category-item border rounded p-3 mb-3">

        <div class="d-flex justify-content-between mb-2">

          <strong>一级分类</strong>

          <button type="button" class="btn btn-sm btn-danger remove-category">
            删除
          </button>

        </div>

        <input
          type="text"
          class="form-control mb-2 category-type"
          value="${type}"
        >

        <input
          type="text"
          class="form-control category-tags"
          value="${tagStr}"
          placeholder="剧情,悬疑,科幻"
        >

        <div class="form-text mt-1">
          二级标签用英文逗号分隔
        </div>

      </div>
    `

    categoryBox.insertAdjacentHTML("beforeend", html)
  })
}

/* =========================
   新增一级分类
========================= */
addCategoryBtn.addEventListener("click", () => {

  const html = `
    <div class="category-item border rounded p-3 mb-3">

      <div class="d-flex justify-content-between mb-2">

        <strong>一级分类</strong>

        <button type="button" class="btn btn-sm btn-danger remove-category">
          删除
        </button>

      </div>

      <input
        type="text"
        class="form-control mb-2 category-type"
        placeholder="例如：电影"
      >

      <input
        type="text"
        class="form-control category-tags"
        placeholder="剧情,悬疑,科幻"
      >

      <div class="form-text mt-1">
        二级标签用英文逗号分隔
      </div>

    </div>
  `

  categoryBox.insertAdjacentHTML("beforeend", html)
})

/* =========================
   删除分类（事件委托）
========================= */
categoryBox.addEventListener("click", (e) => {

  const btn = e.target.closest(".remove-category")

  if (!btn) return

  const item = btn.closest(".category-item")

  if (item) item.remove()
})

/* =========================
   获取分类 JSON
========================= */
function getCategoryJSON() {

  const items =
    document.querySelectorAll(".category-item")

  const type = []

  const tag = {}

  items.forEach(item => {

    const typeInput =
      item.querySelector(".category-type")

    const tagsInput =
      item.querySelector(".category-tags")

    const typeValue =
      typeInput.value.trim()

    const tagsValue =
      tagsInput.value.trim()

    // 一级分类为空
    if (!typeValue) return

    // 一级分类数组
    type.push(typeValue)

    // 二级标签数组
    tag[typeValue] = tagsValue
      ? tagsValue
        .split(/[,，]/)
        .map(t => t.trim())
        .filter(Boolean)
      : []
  })

  return {
    type,
    tag
  }
}

/* =========================
   保存：首页 + 分类
========================= */
document
  .querySelector("#btnSaveSettings")
  .addEventListener("click", async () => {

    try {

      // 获取分类数据
      const category = getCategoryJSON()

      // =========================
      // 保留隐藏的“全部”标签池
      // 不在设置页显示
      // 不允许用户编辑
      // 但始终写回 JSON
      // =========================
      category.tag["全部"] =
        settingsData?.category?.tag?.["全部"] || []

      const payload = {

        limit: {
          recommendLimit: Number(homeLimit.value),
          libraryLimit: Number(pageLimit.value)
        },

        category,

        system: {
          lastUpdate:
            settingsData?.system?.lastUpdate
        }
      }

      if (!confirm("确定要更改设置吗？")) {
        return;
      }

      const res =
        await axios.put("/api/settings", payload)

      if (res.code === 200) {

        // 更新本地缓存
        settingsData = res.data

        myAlert(true, "保存成功")
      }

    } catch (err) {

      console.error(err)

      myAlert(false, "保存失败")
    }
  })

/* =========================
   保存：账户设置
========================= */
document
  .querySelector("#btnUpdateAccount")
  .addEventListener("click", async () => {

    try {

      const username =
        adminUsername.value.trim()

      const password =
        adminPassword.value.trim()

      const rePassword =
        adminRePassword.value.trim()

      if (!username) {
        return myAlert(false, "用户名不能为空")
      }

      if (!password) {
        return myAlert(false, "密码不能为空")
      }

      if (password !== rePassword) {
        return myAlert(false, "两次密码输入不一致")
      }

      if (!confirm("确定要更改账户与密码吗？")) {
        return;
      }

      const payload = {

        account: {
          username,
          password
        }
      }

      const res =
        await axios.put("/api/settings", payload)

      if (res.code === 200) {

        // 更新本地缓存
        settingsData = res.data

        myAlert(true, "账户更新成功")
      }

    } catch (err) {

      console.error(err)

      myAlert(false, "账户更新失败")
    }
  })

/* =========================
 Banner 上传功能
========================= */

// 暂存选中的文件
let bannerFiles = [];

// 监听文件选择
document.getElementById("bannerFiles").addEventListener("change", (e) => {
  bannerFiles = Array.from(e.target.files || []);
});

// 保存 banner
document.getElementById("btnSaveBanner").addEventListener("click", async () => {

  try {

    if (!confirm("确定要更新Banner吗？旧Banner将被替换")) {
      return;
    }
    // if (!bannerFiles.length) {
    //   return myAlert(false, "请选择Banner图片");
    // }

    const btn = document.getElementById("btnSaveBanner");
    btn.disabled = true;
    btn.innerText = "上传中...";

    // 1. 组装 FormData
    const formData = new FormData();

    bannerFiles.forEach(file => {
      formData.append("banners", file);
    });

    // 2. 请求后端（覆盖式更新）
    const res = await axios.put("/api/banners", formData);

    if (res.code === 200) {

      myAlert(true, "Banner更新成功");

      // 清空文件选择
      bannerFiles = [];
      document.getElementById("bannerFiles").value = "";

      // 可选：重新拉取最新 banner
      // await loadBanners();

    } else {
      myAlert(false, res.message || "更新失败");
    }

  } catch (err) {

    console.error(err);
    myAlert(false, "Banner上传失败");

  } finally {

    const btn = document.getElementById("btnSaveBanner");
    btn.disabled = false;
    btn.innerText = "保存 Banner";
  }
});