/**
 * 初始化分类统计饼图
 * @param {Object} categoryStats 后端返回的分类数据
 */
function initCategoryChart(categoryStats) {
  const ctx = document.getElementById('categoryChart').getContext('2d');

  // 1. 提取标签(键)和数据(值)
  const labels = Object.keys(categoryStats); // ["剧情", "动作"]
  const data = Object.values(categoryStats);   // [5, 3]

  // 2. 实例化图表
  new Chart(ctx, {
    type: 'doughnut', // 使用环形图，比纯饼图更现代
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: [
          '#3b82f6', // 蓝色
          '#10b981', // 绿色
          '#f59e0b', // 橙色
          '#06b6d4', // 青色
          '#8b5cf6', // 紫色
          '#f43f5e'  // 红色
        ],
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom', // 图例放在底部
          labels: {
            usePointStyle: true,
            padding: 20,
            font: { size: 12 }
          }
        }
      },
      cutout: '70%' // 环形中间空心的比例
    }
  });
}

// 页面加载后的主逻辑
async function initDashboard() {
  try {

    // 获取后端数据
    const res = await axios.get('/api/dashboard')

    const { stats, tags, recent } = res.data

    // 顶部统计卡片
    document.getElementById('totalNum').innerText = stats.total
    document.getElementById('recNum').innerText = stats.recommend
    document.getElementById('tagNum').innerText = stats.tagNum
    document.getElementById('storageNum').innerText = stats.storage + ' MB'

    // 渲染饼图
    initCategoryChart(tags)

    // 最近上传列表
    renderRecentList(recent)

  } catch (err) {
    console.error("Dashboard 加载失败:", err)
  }
}

// 渲染最近上传列表的方法
function renderRecentList(list) {
  const container = document.getElementById('recentList')

  if (!list || list.length === 0) {
    container.innerHTML = '<p class="text-muted text-center py-4">暂无数据</p>'
    return
  }

  container.innerHTML = list.map(item => `
    <li class="activity-item">

      <div class="activity-img">
        <img src="${item.cover || '../../assets/images/default-cover.png'}" alt="">
      </div>

      <div class="activity-content">
        <h4 class="activity-title">${item.title}</h4>
        <p class="activity-time">
          ${item.createTime} · ${item.modelName || '未知'}
        </p>
      </div>

    </li>
  `).join('')
}

// 启动！
document.addEventListener('DOMContentLoaded', initDashboard);