/**
 * ==========================================
 * 第一部分：状态与初始化
 * ==========================================
 */

// 配置后端服务地址，用于拼接图片/视频路径
const API_BASE = "http://localhost:3000";

document.querySelector('.sidebar-brand').addEventListener('click', () => {
  document.querySelector('.admin-sidebar').classList.toggle('open');
});

// 1. 全局状态
const state = {
  allData: [],      // 原始全量数据（只读，从接口获取）
  filteredData: [], // 过滤后的数据（搜索、筛选后的结果）
  pager: null,      // 分页器实例
  settings: null,   // settings配置信息
  tempFiles: {      // 暂存当前操作的文件
    cover: null,
    videos: [],
    stills: []
  }
};

// 2. 核心 DOM 引用（统一管理）
const doms = {
  tbody: document.querySelector(".art-list"),
  searchTitle: document.getElementById("searchTitle"),
  searchModel: document.getElementById("searchModel"),
  filterType: document.getElementById("filterType"),
  filterRecommend: document.getElementById("filterRecommend"),
  pagination: document.querySelector(".pagination"),
  dataModal: document.getElementById("dataModal"),
  dataForm: document.getElementById("dataForm")
};

// 3. 获取数据并启动
async function initData() {
  try {
    // 向后端接口请求数据（先配置request.js的BaseURL）
    const settingsRes = await axios.get("/api/settings");  // 获取系统配置
    state.settings =
      settingsRes.code === 200
        ? settingsRes.data
        : null;

    // 获取影片数据
    const res = await axios.get("/api/films");

    // 填充状态
    state.allData = res.code === 200 ? res.data : [];
    state.filteredData = [...state.allData];

    // 触发后续模块
    renderTagOptions(); // 填充标签下拉框
    renderTypeRadios();

    state.pager = createPagination({  // 创建分页器实例
      data: state.filteredData,
      pageSize: 5,
      paginationEl: doms.pagination,
      render: renderTable,
      persistKey: "film_list_page"
    });

    state.pager.renderPage();  // 首次渲染第一页

    bindEvents(); // 绑定事件监听器

  } catch (err) {
    console.error("数据初始化失败:", err);
    alert("系统初始化失败！");
  }
}

// 4. 页面加载后立即执行初始化
document.addEventListener("DOMContentLoaded", initData);


/**
 * ==========================================
 * 第二部分：渲染模块
 * ==========================================
 */

// 渲染影片分类单选框
function renderTypeRadios() {

  const typeGroup =
    document.getElementById("typeGroup");

  if (!typeGroup) return;

  const types =
    state.settings?.category?.type || [];

  typeGroup.innerHTML = types.map(type => {

    const id = `type-${type}`;

    return `
      <div class="form-check">

        <input
          class="form-check-input"
          type="radio"
          name="type"
          value="${type}"
          id="${id}"
        >

        <label
          class="form-check-label"
          for="${id}"
        >
          ${type}
        </label>

      </div>
    `;
  }).join("");
}

// 1. 动态生成筛选下拉框里的标签选项
function renderTagOptions() {
  if (!doms.filterType) return;

  // 使用 flatMap 可以把每个影片的 tags 数组平铺展开成一个大数组
  // 比如：[['王家卫', '经典'], ['诺兰', '经典']] -> ['王家卫', '经典', '诺兰', '经典']
  const rawTags = state.allData.flatMap(item => item.tags || []);

  // 使用 Set 进行高效去重，再用展开运算符 [...] 变回普通数组
  const uniqueTags = [...new Set(rawTags)];

  // 将去重后的标签组装成 HTML，保留原有的“全部标签”默认项
  doms.filterType.innerHTML = `
    <option value="">全部标签</option>
    ${uniqueTags.map(tag => `<option value="${tag}">${tag}</option>`).join("")}
  `;
}


//2. 渲染表格内容
//@param {Array} list - 需要渲染的数据数组
function renderTable(list = []) {
  if (!doms.tbody) return;

  // 如果传入的数组是空的，展示“暂无数据”提示
  if (list.length === 0) {
    doms.tbody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center text-muted py-4">
          <i class="iconfont icon-empty mb-2 d-block" style="font-size: 24px;"></i>
          没有找到相关数据
        </td>
      </tr>
    `;
    return;
  }

  // 遍历数组，生成每一行的 HTML 字符串
  doms.tbody.innerHTML = list.map(item => {

    // 处理分类
    const category = item.type || "未分类";

    // 预处理标签：将 tags 数组转换为一个个小徽章 (Badge) HTML
    const tagsHtml = (item.tags || [])
      .map(t => `<span class="badge bg-secondary me-1">${t}</span>`)
      .join("");

    // 处理封面图片：如果 assets 或 cover 不存在，使用默认占位图
    // ？(可选链操作符)：到空值（null 或 undefined）立即停止，并返回 undefined，而不是抛出错误
    const coverUrl = item.assets?.cover?.url
      ? (item.assets.cover.url.startsWith('http')
        ? item.assets.cover.url
        : API_BASE + item.assets.cover.url)
      : "../../assets/images/default-cover.png";   // 拼接后端基地址，访问本机文件


    return `
      <tr class="align-middle">
        <td>
          <img
            src="${coverUrl}"
            onerror="this.src='../../assets/images/default-cover.png'"
            style="width:50px;height:70px;object-fit:cover;border-radius:4px;box-shadow: 0 2px 4px rgba(0,0,0,0.1);"
          >
        </td>

        <td>
          <div class="fw-bold">${item.title}</div>
        </td>

        <td>${item.modelName || ""}</td>

        <td>
          <span class="badge bg-light text-dark">
            ${category}
          </span>
        </td>

        <td>${tagsHtml}</td>

        <td>
          ${item.isRecommend
        ? "⭐ <span class='text-warning fw-bold'>推荐</span>"
        : "<span class='text-muted'>未推荐</span>"
      }
        </td>

        <td>${item.createTime || "无日期"}</td>

        <td class="text-end" data-id="${item.id}">
          <button class="btn btn-sm btn-outline-primary edit-btn">
            <i class="iconfont icon-edit"></i> 编辑
          </button>

          <button class="btn btn-sm btn-outline-danger del-btn ms-1">
            <i class="iconfont icon-delete"></i> 删除
          </button>
        </td>
      </tr>
    `;
  }).join("");
}


/**
 * ==========================================
 * 第三部分：交互与过滤模块
 * ==========================================
 */

//1. 核心过滤逻辑（读取所有筛选框的值，从 allData 中筛选出符合条件的记录渲染）
function applyFilters() {
  // 获取当前所有筛选控件的值
  // toLowerCase()：将string转换为小写，方便后续比较时忽略大小写差异
  const titleVal = doms.searchTitle.value.trim().toLowerCase();    // 标题
  const modelVal = doms.searchModel.value.trim().toLowerCase();    // 演员/模特
  const tagVal = doms.filterType.value;                            // 标签下拉框
  const recommendVal = doms.filterRecommend.value;                 // 推荐状态

  // 对全量数据 state.allData 进行过滤
  state.filteredData = state.allData.filter(item => {

    // A. 标题搜索
    const matchTitle =
      !titleVal ||
      item.title.toLowerCase().includes(titleVal);

    // B. 演员搜索
    const matchModel =
      !modelVal ||
      (item.modelName || "")
        .toLowerCase()
        .includes(modelVal);

    // C. 标签筛选：判断影片的 tags 数组里是否包含选中的 tag
    const matchTag =
      !tagVal ||
      (item.tags || []).includes(tagVal);

    // D. 推荐状态：将用户输入与数据中的recommend状态进行严格比较
    // !!item.isRecommend：将数据强制转换为布尔值，确保 undefined/null 也能正确处理
    let matchRecommend = true;

    if (recommendVal !== "") {
      const isRec = recommendVal === "true";
      matchRecommend = !!item.isRecommend === isRec;
    }

    // 只有四个条件同时满足，才保留这条数据
    return (
      matchTitle &&
      matchModel &&
      matchTag &&
      matchRecommend
    );
  });

  // 将过滤后的结果交给分页器，让分页器重新计算页数并渲染第一页
  if (state.pager) {
    state.pager.update(state.filteredData);
  } else {
    renderTable(state.filteredData);
  }
}

// 2. 绑定事件监听器(告诉浏览器，当用户在这些输入框里操作时，立刻去执行 applyFilters)
function bindEvents() {

  // 搜索框：input 事件会在用户每打一个字时都触发，体验非常顺滑
  doms.searchTitle.addEventListener("input", applyFilters);
  doms.searchModel.addEventListener("input", applyFilters);

  // 下拉框：change 事件在用户选择不同选项时触发
  doms.filterType.addEventListener("change", applyFilters);
  doms.filterRecommend.addEventListener("change", applyFilters);

  // 按钮：新增影片
  document.getElementById("btnAdd").onclick = () => {
    toggleModal(true);
    document.getElementById("modalTitle").innerText = "新增影片";
  };

  // 按钮：弹窗内的“取消”和“关闭”
  document.getElementById("btnClose").onclick = () => toggleModal(false);
  document.getElementById("btnCancel").onclick = () => toggleModal(false);

  // 按钮：表格内的“编辑”和“删除”
  doms.tbody.onclick = async (e) => {
    const btn = e.target.closest("button");  //closest()方法会从当前元素开始，找最近的button
    if (!btn) return;

    const id = btn.parentElement.dataset.id;

    if (btn.classList.contains("edit-btn")) {
      handleEdit(id);
    } else if (btn.classList.contains("del-btn")) {

      // 删除逻辑：通知后端删文件和记录
      if (confirm("确定要永久删除这部影片及其附件吗？")) {
        try {
          // 请求后端删除接口
          const res = await axios.delete(`/api/films/${id}`);

          if (res.code === 200) {
            myAlert(true, "删除成功！");
            // 重新加载数据
            initData();
          }
        } catch (err) {
          myAlert(false, "删除失败，请稍后再试");
        }
      }
    }
  };

  // 启动文件选择监听
  handleFileChange();

  // 按钮: 保存
  document.getElementById("btnSave").onclick = handleSave;
}


/**
 * ==========================================
 * 第四部分：弹窗与表单模块
 * ==========================================
 */

// 1. 控制弹窗显示/隐藏
function toggleModal(show = true) {

  if (show) {

    doms.dataModal.style.display = "block";
    doms.dataModal.classList.add("show");

    document.body.style.overflow = "hidden"; // 弹窗时禁止背景滚动

  } else {

    doms.dataModal.style.display = "none";
    doms.dataModal.classList.remove("show");

    document.body.style.overflow = "auto";

    // 隐藏时顺便重置表单和临时文件
    doms.dataForm.reset();

    state.tempFiles = {
      cover: null,
      videos: [],
      stills: []
    };

    document.getElementById("editId").value = ""; // 清空隐藏的 ID
  }
}

// 2. 处理编辑按钮点击
// @param {string} id - 影片ID
function handleEdit(id) {

  const item = state.allData.find(f => f.id === id); // 从 allData 中找到那条数据

  if (!item) return;

  // 回显数据
  document.getElementById("modalTitle").innerText = "编辑影片";

  document.getElementById("editId").value = item.id; // 存入隐藏域，标记这是在修改

  // 将数据填入表单对应的输入框里
  doms.dataForm.title.value = item.title || "";

  doms.dataForm.modelName.value = item.modelName || "";

  const typeRadio = document.querySelector(
    `input[name="type"][value="${item.type}"]`
  );

  if (typeRadio) {
    typeRadio.checked = true;
  }

  document.getElementById("tags").value =
    (item.tags || []).join(", ");

  document.getElementById("desc").value =
    item.desc || "";

  document.getElementById("createTime").value =
    item.createTime || "";

  // 处理推荐状态
  document.getElementById("isRecommend").checked =
    !!item.isRecommend;

  // 旧文件
  document.getElementById("oldCover").value =
    item.assets?.cover?.url || "";

  document.getElementById("oldVideo").value =
    JSON.stringify(item.assets?.videos || []);

  document.getElementById("oldImages").value =
    JSON.stringify(item.assets?.stills || []);

  // 打开弹窗
  toggleModal(true);
}

// 3. 监听文件选择
// 作用：当用户选了图片或视频，立刻存入 state.tempFiles
function handleFileChange() {

  const coverInput = document.getElementById("coverFile");

  const videoInput = document.getElementById("videoFiles");

  const imagesInput = document.getElementById("imageFiles");

  coverInput.onchange = (e) => {
    state.tempFiles.cover = e.target.files[0];
  };

  videoInput.onchange = (e) => {
    state.tempFiles.videos =
      Array.from(e.target.files);
  };

  imagesInput.onchange = (e) => {
    state.tempFiles.stills = Array.from(e.target.files);
  };
}


/**
 * ==========================================
 * 第五部分：保存与提交
 * ==========================================
 */

// 核心保存函数：处理“新增”或“编辑”的提交
async function handleSave() {

  // 标题非空校验
  const titleEl = document.getElementById("title");
  const title = titleEl.value.trim();

  if (!title) {
    myAlert(false, "请输入影片标题");
    titleEl.classList.add("is-invalid");
    titleEl.focus();
    return;
  }

  // 获取editId隐藏表单数据
  const editId = document.getElementById("editId").value;

  // 生成 ID
  const finalId = editId || "f" + Date.now();

  // 创建 FormData
  const formData = new FormData(doms.dataForm);

  // 文件处理
  if (state.tempFiles.cover) {
    formData.set("cover", state.tempFiles.cover);
  }

  formData.delete("videos");
  state.tempFiles.videos.forEach(file => {
    formData.append("videos", file);
  });

  // 图集
  formData.delete("stills");
  state.tempFiles.stills.forEach(file => {
    formData.append("stills", file);
  });

  // checkbox统一字符串
  formData.set(
    "isRecommend",
    document.getElementById("isRecommend").checked ? "true" : "false"
  );

  // 3. 开始提交到后端 (POST)/api/films
  try {
    const saveBtn = document.getElementById("btnSave");
    saveBtn.innerText = "正在保存...";
    saveBtn.disabled = true;

    // 根据是否有 editId 判断 PUT 还是 POST
    const res = editId
      ? await axios.put(`/api/films/${editId}`, formData)
      : await axios.post(`/api/films/${finalId}`, formData);

    if (res.code === 200) {
      myAlert(true, res.message || "保存成功");

      // 成功后直接重置并刷新
      toggleModal(false);
      await initData();

    } else {
      myAlert(false, res.message || "保存失败");
    }

  } catch (err) {
    console.error("保存失败:", err);
    myAlert(false, "网络错误或服务器异常");
  } finally {
    const saveBtn = document.getElementById("btnSave");
    saveBtn.innerText = "保存";
    saveBtn.disabled = false;
  }
}