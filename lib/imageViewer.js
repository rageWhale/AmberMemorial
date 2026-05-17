// 通用图片查看器 Lightbox
const ImageViewer = (function () {
  let list = []
  let currentIndex = 0

  const mask = document.querySelector('.img-viewer-mask')
  const img = document.querySelector('.img-viewer-img')
  const prevBtn = document.querySelector('.img-prev')
  const nextBtn = document.querySelector('.img-next')
  const closeBtn = document.querySelector('.img-close')

  // 根据 currentIndex 渲染当前大图
  function render() {
    if (!list.length) return
    img.src = list[currentIndex].image
  }

  // 打开查看器
  function open(index = 0) {
    if (!list.length) return
    currentIndex = index
    render()
    mask.classList.remove('hidden')
    document.body.style.overflow = 'hidden'
  }

  // 关闭查看器
  function close() {
    mask.classList.add('hidden')
    document.body.style.overflow = ''
  }

  // 上一张
  function prev() {
    if (!list.length) return
    currentIndex = (currentIndex - 1 + list.length) % list.length
    render()
  }

  // 下一张
  function next() {
    if (!list.length) return
    currentIndex = (currentIndex + 1) % list.length
    render()
  }

  // 初始化
  function init(data = []) {
    list = data

    prevBtn.onclick = prev
    nextBtn.onclick = next
    closeBtn.onclick = close

    // 点击遮罩关闭
    mask.onclick = function (e) {
      if (e.target === mask) close()
    }

    // 键盘控制
    document.onkeydown = function (e) {
      if (mask.classList.contains('hidden')) return

      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
      if (e.key === 'Escape') close()
    }
  }

  return {
    init,
    open
  }
})()