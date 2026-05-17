// 搜索输入值传递函数
function getSearchValue() {

  const searchInput = document.querySelector(".search input")
  const btn = document.querySelector(".search a")

  if (!searchInput || !btn) return

  // 搜索逻辑
  function handleSearch() {

    const value = searchInput.value.trim()

    if (!value) {
      myAlert(false, "搜索关键词为空!")
      return
    }

    // 清空输入框
    searchInput.value = ""

    // 跳转搜索页
    window.location.href =
      `/web/pages/search/index.html?search=${encodeURIComponent(value)}`

  }

  // 点击按钮搜索
  btn.addEventListener("click", (e) => {
    e.preventDefault()
    handleSearch()
  })

  // 回车搜索
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      handleSearch()
    }
  })
}

// DOM 加载完成
document.addEventListener("DOMContentLoaded", getSearchValue)