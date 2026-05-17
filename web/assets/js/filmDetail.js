// 所谓伊人电影馆 - 详情页逻辑

// 渲染页面内容
function renderDetail(detail) {
  const container = document.querySelector(".album-detail");

  // 解构嵌套资源
  const coverImg = detail.assets?.cover?.url || '';
  const videos = detail.assets?.videos || [];
  const stills = detail.assets?.stills || [];

  container.innerHTML = `
    <div class="warpper">
      <div class="top">
        <div class="cover">
          <img src="${coverImg}" alt="${detail.title}">
        </div>

        <div class="info">
          <h2>${detail.title}</h2>

          ${detail.modelName
      ? `<a href="javascript:void(0)" class="btn-model">${detail.modelName}</a>`
      : ''
    }

          <p class="desc-text">
            ${detail.desc || '暂无简介'}
          </p>

          <div class="tags-box">
            ${(detail.tags || [])
      .map(tag => `<span class="tag-item">${tag}</span>`)
      .join('')}
          </div>
        </div>
      </div>

      ${videos.length
      ? `
      <div class="video-box">

        <h3>影片资源</h3>

        <div class="video-list ${videos.length === 1 ? 'single-video' : ''}">

          ${videos.map((item, index) => `
          
            <div class="video-item">

              ${videos.length > 1 ? `
                <p class="video-title">
                  视频 ${index + 1}
                </p>`: ''
        }

              <div class="video">
                <video
                  src="${item.url}"
                  controls
                  preload="metadata"
                ></video>
              </div>

            </div>

          `).join('')}

        </div>

      </div>`
      : ''
    }

      <div class="preview">
        <h3>剧照预览</h3>

        <ul class="waterfall-list">
          ${stills
      .map(
        (item, index) => `
            <li
              class="waterfall-item"
              data-index="${index}"
            >
              <img
                src="${item.url}"
                alt="剧照"
                loading="lazy"
              >
            </li>
          `
      )
      .join("")}
        </ul>
      </div>
    </div>
  `;

  // 初始化图片查看器
  if (stills.length) {

    // viewer 数据
    const viewerData = stills.map(item => ({
      image: item.url
    }));

    // 初始化
    ImageViewer.init(viewerData);

    // 事件委托
    const previewList = container.querySelector(".waterfall-list");

    previewList.addEventListener("click", (e) => {

      // 不管点到 img 还是 li 都能找到
      const item = e.target.closest(".waterfall-item");

      if (!item) return;

      const index = Number(item.dataset.index);

      ImageViewer.open(index);
    });
  }
}

// 初始化入口
async function init() {

  // 获取 ID 参数
  const id = new URLSearchParams(window.location.search).get("id");

  if (!id) return;

  try {

    // 获取数据
    const res = await http.get("/api/films");

    // 查找影片
    const detail = res.data.find(
      item => String(item.id) === String(id)
    );

    // 渲染
    if (detail) {

      renderDetail(detail);

    } else {

      document.querySelector(".album-detail").innerHTML = `
        <h2 style="text-align:center;padding:100px;">
          影片不存在
        </h2>
      `;
    }

  } catch (err) {

    console.error("加载详情失败:", err);

    document.querySelector(".album-detail").innerHTML = `
      <h2 style="text-align:center;padding:100px;">
        加载失败
      </h2>
    `;
  }
}

document.addEventListener("DOMContentLoaded", init);