// 设置 axios 请求的基础地址（所有接口都会拼在这个前面）
axios.defaults.baseURL = "http://localhost:3000"


// 请求拦截器：在每次请求发送前执行
axios.interceptors.request.use((config) => {

  // 从本地获取 token
  const token = localStorage.getItem("token")

  // 如果有 token，就统一加到请求头里（用于身份验证）
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  // 必须返回 config，否则请求会被阻断
  return config
})


// 响应拦截器：接口返回数据后统一处理
axios.interceptors.response.use(

  // 正常返回：直接把 data 抽出来（简化调用）
  (res) => res.data,

  // 失败处理
  (err) => {

    // 获取状态码
    const status = err?.response?.status

    // 401：未登录或 token 失效
    if (status === 401) {
      alert("登录失效，请重新登录")
      localStorage.removeItem("token")
      location.href = "../login/index.html"
    }

    // 继续抛出错误，方便后续 catch
    return Promise.reject(err)
  }
)