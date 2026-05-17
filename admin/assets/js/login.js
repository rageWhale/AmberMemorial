document
  .querySelector(".login-form")
  .addEventListener("submit", async (e) => {

    e.preventDefault()

    const formDom =
      document.querySelector(".login-form")

    const loginInfo =
      serialize(formDom, {
        hash: true,
        empty: false
      })

    const {
      username,
      password
    } = loginInfo

    try {

      // 获取系统配置
      const res = await axios.get("/api/settings");
      const settings = res.data; 

      // 后台账号密码
      const adminAccount =
        settings?.account

      // 验证
      if (
        username === adminAccount.username
        &&
        password === adminAccount.password
      ) {

        // 登录成功
        localStorage.setItem(
          "token",
          "admin-token"
        )

        // 提示
        myAlert(
          true,
          "验证通过，正在进入系统..."
        )

        // 跳转
        setTimeout(() => {

          location.href =
            "../films/index.html"

        }, 800)

      } else {

        myAlert(
          false,
          "账号或密码错误，请重试"
        )
      }

    } catch (error) {

      console.error(error)

      myAlert(
        false,
        "系统配置加载失败"
      )
    }
  })