(function () {

  const BASE_URL = "http://localhost:3000"

  async function request(url, options = {}) {
    const res = await fetch(BASE_URL + url, {
      method: options.method || "GET",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      },
      body: options.body ? JSON.stringify(options.body) : undefined
    })

    const data = await res.json()

    if (!res.ok) {
      throw new Error(data.message || "请求失败")
    }

    return data
  }

  // 封装 GET / POST
  const http = {
    get(url) {
      return request(url, { method: "GET" })
    },

    post(url, data) {
      return request(url, {
        method: "POST",
        body: data
      })
    }
  }

  // ❗关键：挂到局部命名空间（不是 window）
  window.http = http

})()