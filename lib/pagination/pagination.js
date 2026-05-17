// =========================
// 通用分页器（增强版：支持记忆页码）
// =========================
function createPagination({
  data = [],
  pageSize = 8,
  paginationEl,
  render,
  persistKey = null // ⭐ 页码记忆
}) {

  let currentList = data;

  // =========================
  // 初始化页码
  // =========================
  let currentPage = persistKey
    ? Number(localStorage.getItem(persistKey)) || 1
    : 1;

  // =========================
  // 获取当前页数据
  // =========================
  function getPageData() {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return currentList.slice(startIndex, endIndex);
  }

  // =========================
  // 总页数
  // =========================
  function getPageCount() {
    return Math.ceil(currentList.length / pageSize);
  }

  // =========================
  // 当前页
  // =========================
  function getCurrentPage() {
    return currentPage;
  }

  // =========================
  // 设置页码
  // =========================
  function setPage(page) {

    const pageCount = getPageCount();

    if (page < 1) page = 1;
    if (page > pageCount) page = pageCount;

    currentPage = page;
  }

  // =========================
  // 上一页
  // =========================
  function prev() {
    if (currentPage > 1) {
      currentPage--;
    }
  }

  // =========================
  // 下一页
  // =========================
  function next() {
    if (currentPage < getPageCount()) {
      currentPage++;
    }
  }

  // =========================
  // 保存页码
  // =========================
  function savePage() {
    if (persistKey) {
      localStorage.setItem(persistKey, currentPage);
    }
  }

  // =========================
  // 渲染分页
  // =========================
  function renderPagination() {

    const pageCount = getPageCount();

    // 无分页
    if (pageCount <= 1) {
      paginationEl.innerHTML = "";
      return;
    }

    // =========================
    // 手机端减少页码数量
    // =========================
    const isMobile = window.innerWidth <= 480;

    // PC显示7个
    // 手机显示5个
    const maxVisible = isMobile ? 5 : 7;

    let str = `
      <a href="javascript:;" 
         class="prev ${currentPage === 1 ? "disabled" : ""}">
         上一页
      </a>
    `;

    // =========================
    // 计算显示范围
    // =========================
    let start = currentPage - Math.floor(maxVisible / 2);
    let end = currentPage + Math.floor(maxVisible / 2);

    // 左边越界
    if (start < 1) {
      start = 1;
      end = maxVisible;
    }

    // 右边越界
    if (end > pageCount) {
      end = pageCount;
      start = pageCount - maxVisible + 1;
    }

    // 修正 start
    if (start < 1) {
      start = 1;
    }

    // =========================
    // 首页
    // =========================
    if (start > 1) {

      str += `
        <a href="javascript:;" 
           class="page"
           data-page="1">
           1
        </a>
      `;

      // 省略号
      if (start > 2) {
        str += `
          <span class="ellipsis">...</span>
        `;
      }
    }

    // =========================
    // 中间页码
    // =========================
    for (let i = start; i <= end; i++) {

      str += `
        <a href="javascript:;" 
           class="page ${currentPage === i ? "active" : ""}" 
           data-page="${i}">
           ${i}
        </a>
      `;
    }

    // =========================
    // 尾页
    // =========================
    if (end < pageCount) {

      // 省略号
      if (end < pageCount - 1) {
        str += `
          <span class="ellipsis">...</span>
        `;
      }

      str += `
        <a href="javascript:;" 
           class="page"
           data-page="${pageCount}">
           ${pageCount}
        </a>
      `;
    }

    // =========================
    // 下一页
    // =========================
    str += `
      <a href="javascript:;" 
         class="next ${currentPage === pageCount ? "disabled" : ""}">
         下一页
      </a>
    `;

    paginationEl.innerHTML = str;
  }

  // =========================
  // 渲染当前页
  // =========================
  function renderPage() {

    render(getPageData());

    renderPagination();

    // 保存页码
    savePage();
  }

  // =========================
  // 更新数据（搜索/筛选）
  // =========================
  function update(newList = []) {

    currentList = newList;

    // 数据变化回第一页
    currentPage = 1;

    renderPage();
  }

  // =========================
  // 分页事件
  // =========================
  function bindPaginationEvent() {

    paginationEl.addEventListener("click", (e) => {

      const target = e.target;

      // 禁用按钮
      if (target.classList.contains("disabled")) {
        return;
      }

      // 页码
      if (target.classList.contains("page")) {

        setPage(+target.dataset.page);

        renderPage();
      }

      // 上一页
      if (target.classList.contains("prev")) {

        prev();

        renderPage();
      }

      // 下一页
      if (target.classList.contains("next")) {

        next();

        renderPage();
      }
    });
  }

  // 初始化
  bindPaginationEvent();

  // =========================
  // 对外暴露
  // =========================
  return {
    getPageData,
    getPageCount,
    getCurrentPage,
    setPage,
    prev,
    next,
    update,
    renderPage
  };
}