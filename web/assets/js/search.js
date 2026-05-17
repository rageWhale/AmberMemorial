let dataArr = []; // 原始总数据
let dataArrSearched = []; // 搜索后的过滤数据
let pager = null;

// 获取URL中的参数
function getKeyword() {
  const params = new URLSearchParams(location.search);
  return params.get("search")
}

// 渲染列表
function render(arr = []) {
  const listEl = document.querySelector(".film-list");
  let str = "";

  if (arr.length === 0) {
    listEl.innerHTML = `
      <div class="no-results" style="text-align:center; padding: 50px; color: #999; grid-column: 1 / -1;">
        <span class="iconfont icon-search" style="font-size: 48px; display:block; margin-bottom:10px;"></span>
        <p>抱歉，没有找到与关键词相关的影片。</p>
      </div>
    `;
    return;
  }

  arr.forEach(item => {
    // 适配新的数据结构：assets.cover.url
    const { assets, title, id, type } = item;
    const coverUrl = assets.cover.url;

    str += `
      <div class="card">
        <a href="/web/pages/filmDetail/index.html?id=${id}">
          <div class="pic">
            <img src="${coverUrl}" alt="${title}">
            <span class="tag">${type}</span>
          </div>
          <div class="info">
             <p class="title">${title}</p>
          </div>
        </a>
      </div>
    `;
  });

  listEl.innerHTML = str;
}

// 筛选数据：支持标题和标签搜索
function filterData(arr, keyword) {
  if (!keyword || keyword.trim() === "") {
    return arr;
  }

  const key = keyword.toLowerCase().trim();

  return arr.filter(item => {
    // 检查标题是否包含关键词
    const titleMatch = item.title.toLowerCase().includes(key);

    // 检查标签数组中是否有任何一个标签包含关键词
    const tagMatch = item.tags.some(tag => tag.toLowerCase().includes(key));

    return titleMatch || tagMatch;
  });
}

// 初始化
async function init() {
  try {
    // 1. 获取接口数据
    const res = await http.get("/api/films");
    dataArr = res.data;

    // 2. 获取搜索词并过滤
    const keyword = getKeyword();
    dataArrSearched = filterData(dataArr, keyword);

    // 3. 更新统计人数/结果数
    const countEl = document.querySelector("#result-count");
    if (keyword) {
      countEl.innerHTML = `关键词 "<strong>${keyword}</strong>"：共找到 ${dataArrSearched.length} 部作品`;
    } else {
      countEl.textContent = `全部作品：共 ${dataArrSearched.length} 部`;
    }

    // 4. 初始化分页器
    pager = createPagination({
      data: dataArrSearched,
      pageSize: 8,
      paginationEl: document.querySelector(".pagination"),
      render: render,  // 内部会自动调用 render(当前页数据)
      persistKey: "search_list_page"
    });

    // 5. 首次渲染
    pager.renderPage();

  } catch (error) {
    console.error("数据加载失败:", error);
    const listEl = document.querySelector(".film-list");
    if (listEl) {
      listEl.innerHTML = "<p style='text-align:center; padding:20px;'>服务器开小差了，请稍后再试...</p>";
    }
  }
}

// 执行初始化
init();
