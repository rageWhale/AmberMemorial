// --- 获取系统设置 ---
async function getSettings() {

  try {

    const res = await http.get("/api/settings")

    return res.data

  } catch (error) {

    console.error("获取系统配置失败:", error)

    return null
  }
}

// --- 轮播图模块 ---
async function initBanner() {

  const bannerPic = document.querySelector(".bannerPic")
  const dotsBox = document.querySelector(".bannerDots ol")
  const bannerBox = document.querySelector(".bannerBox")

  let index = 0
  let timer

  try {

    const res = await http.get("/api/banners")

    const bannerData = res.data

    if (!bannerData.length) return

    bannerData.forEach((item, i) => {

      const picLi = document.createElement("li")

      picLi.innerHTML = `
        <img src="${item.url}" alt="Banner">
      `

      bannerPic.appendChild(picLi)

      const dotLi = document.createElement("li")

      dotLi.innerHTML = `<i></i>`

      if (i === 0) {
        dotLi.classList.add("bDactive1")
      }

      dotsBox.appendChild(dotLi)
    })

    const dots =
      document.querySelectorAll(".bannerDots li")

    const moveSlide = () => {

      bannerPic.style.transform =
        `translateX(-${index * 100}%)`

      dots.forEach(dot => {
        dot.classList.remove("bDactive1")
      })

      dots[index].classList.add("bDactive1")
    }

    const start = () => {

      timer = setInterval(() => {

        index = (index + 1) % bannerData.length

        moveSlide()

      }, 4000)
    }

    start()

    bannerBox.addEventListener("mouseenter", () => {
      clearInterval(timer)
    })

    bannerBox.addEventListener("mouseleave", start)

    dots.forEach((dot, i) => {

      dot.addEventListener("click", () => {

        index = i

        moveSlide()
      })
    })

  } catch (error) {

    console.error("加载轮播图失败:", error)
  }
}

// --- 影片推荐模块 ---
function renderFilms(arr = []) {

  const recommendList =
    document.querySelector(".recommend .text ul")

  const htmlContent = arr.map(film => {

    const coverImg =
      film.assets?.cover?.url
      || "/web/assets/images/default-cover.png"

    const tagString =
      film.tags
        ? film.tags.slice(0, 2).join(" · ")
        : film.type

    return `
      <li>
        <a href="/web/pages/filmDetail/index.html?id=${film.id}">

          <div class="img-box">
            <img src="${coverImg}" alt="${film.title}">
          </div>

          <div class="description">

            <p class="film-info">
              ${tagString}
            </p>

            <p class="film-title">
              <span>${film.title}</span>
            </p>

          </div>

        </a>
      </li>
    `

  }).join("")

  recommendList.innerHTML = htmlContent
}

// --- 洗牌算法随机获取影片 ---
function getRandomFilms(arr, num = 8) {

  const newArr = [...arr]

  for (let i = newArr.length - 1; i > 0; i--) {

    const randomIndex =
      Math.floor(Math.random() * (i + 1))

      ;[
        newArr[i],
        newArr[randomIndex]
      ] = [
          newArr[randomIndex],
          newArr[i]
        ]
  }

  return newArr.slice(0, num)
}

// --- 初始化影片数据 ---
async function initFilms() {

  try {

    // 获取系统配置
    const settings = await getSettings()

    // 推荐数量
    const recommendLimit =
      settings?.limit?.recommendLimit || 8

    // 获取影片
    const res = await http.get("/api/films")

    const allFilms = res.data

    // 推荐影片
    const recommendData =
      allFilms.filter(film => film.isRecommend)

    // 如果推荐为空
    const displayData =
      recommendData.length > 0
        ? recommendData
        : allFilms

    // 首次渲染
    renderFilms(
      getRandomFilms(
        displayData,
        recommendLimit
      )
    )

    // 换一批
    const changeBtn =
      document.querySelector(".recommend .right a")

    if (changeBtn) {

      changeBtn.onclick = (e) => {

        e.preventDefault()

        renderFilms(
          getRandomFilms(
            displayData,
            recommendLimit
          )
        )
      }
    }

  } catch (error) {

    console.error("加载影片数据失败:", error)

    document.querySelector(
      ".recommend .text ul"
    ).innerHTML = `
      <p style="
        text-align:center;
        width:100%;
        color:#999;
      ">
        影片数据加载中...
      </p>
    `
  }
}

// --- 入口 ---
document.addEventListener("DOMContentLoaded", () => {

  initBanner()

  initFilms()
})