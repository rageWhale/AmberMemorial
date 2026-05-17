let dataArr = []

let pager = null

// 系统配置
let settings = null

// 当前一级分类
let currentType = "全部"

// 当前二级标签
let currentTag = "ALL"

// DOM
const list = document.querySelector(".film-list")

const mainTab = document.querySelector(".menu-list")

const subTab = document.querySelector(".tab-list")

/* ====================================
   获取系统配置
==================================== */
async function getSettings() {

  const res = await http.get("/api/settings")

  return res.data
}

/* ====================================
   渲染一级分类
==================================== */
function renderMainType() {

  const typeList = [
    "全部",
    ...(settings?.category?.type || [])
  ]

  let str = ""

  typeList.forEach(type => {

    str += `
      <li
        class="menu-item ${type === "全部" ? "active" : ""}"
        data-type="${type}"
      >
        ${type}
      </li>
    `
  })

  mainTab.innerHTML = str
}

/* ====================================
   渲染二级标签
==================================== */
function renderSubTab(type) {

  const tags = [
    "ALL",
    ...(settings?.category?.tag?.[type] || [])
  ]

  let str = ""

  tags.forEach(tag => {

    str += `
      <li
        class="tab-item ${tag === "ALL" ? "active" : ""}"
        data-tag="${tag}"
      >
        ${tag}
      </li>
    `
  })

  subTab.innerHTML = str
}

/* ====================================
   渲染影片
==================================== */
function render(arr = []) {

  if (!arr.length) {

    list.innerHTML = `
      <div class="empty">
        <p>暂无影片内容</p>
      </div>
    `

    return
  }

  let str = ""

  arr.forEach(item => {

    const {
      id,
      title,
      modelName,
      tags,
      assets
    } = item

    str += `
      <div class="card">

        <a href="/web/pages/filmDetail/index.html?id=${id}">

          <img
            src="${assets?.cover?.url || ''}"
            alt="${title}"
          >

          <div class="info">

            <h3 class="title">
              ${title}
            </h3>

            <p class="actor">
              ${modelName || ""}
            </p>

            <div class="meta">

              <span class="tag">
                ${tags?.join(" / ") || "电影"}
              </span>

            </div>

          </div>

        </a>

      </div>
    `
  })

  list.innerHTML = str
}

/* ====================================
   一级分类过滤
==================================== */
function filterByType() {

  // 全部
  if (currentType === "全部") {

    return dataArr
  }

  return dataArr.filter(item => {

    return item.type === currentType
  })
}

/* ====================================
   二级标签过滤
==================================== */
function filterByTag(arr) {

  // ALL
  if (currentTag === "ALL") {

    return arr
  }

  return arr.filter(item => {

    return item.tags?.includes(currentTag)
  })
}

/* ====================================
   更新页面
==================================== */
function updatePage() {

  // 一级过滤
  const typeFiltered = filterByType()

  // 更新二级标签
  renderSubTab(currentType)

  // 二级过滤
  const finalData = filterByTag(typeFiltered)

  // 更新分页
  pager.update(finalData)
}

/* ====================================
   初始化
==================================== */
async function init() {

  try {

    // 获取系统配置
    settings = await getSettings()

    // 获取影片数据
    const res = await http.get("/api/films")

    dataArr = res.data

    // 渲染一级分类
    renderMainType()

    // 默认渲染二级标签
    renderSubTab("全部")

    // 初始化分页
    pager = createPagination({

      data: dataArr,

      // 后台控制分页数量
      pageSize:
        settings?.limit?.libraryLimit || 12,

      paginationEl:
        document.querySelector(".pagination"),

      render: render,
      persistKey: "library_list_page"
    })

    pager.renderPage()

  } catch (error) {

    console.error("数据加载失败:", error)

    list.innerHTML = `
      <div class="empty">
        <p>数据加载失败</p>
      </div>
    `
  }
}

init()

/* ====================================
   一级分类点击
==================================== */
mainTab.addEventListener("click", (e) => {

  const li = e.target.closest("li")

  if (!li) return

  // active
  document
    .querySelector(".menu-list .active")
    ?.classList.remove("active")

  li.classList.add("active")

  // 当前分类
  currentType = li.dataset.type

  // 重置tag
  currentTag = "ALL"

  // 更新页面
  updatePage()
})

/* ====================================
   二级标签点击
==================================== */
subTab.addEventListener("click", (e) => {

  const li = e.target.closest("li")

  if (!li) return

  // active
  document
    .querySelector(".tab-list .active")
    ?.classList.remove("active")

  li.classList.add("active")

  // 当前tag
  currentTag = li.dataset.tag

  // 一级过滤
  const typeFiltered = filterByType()

  // 二级过滤
  const finalData = filterByTag(typeFiltered)

  // 更新分页
  pager.update(finalData)
})