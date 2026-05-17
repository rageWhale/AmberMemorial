const token = localStorage.getItem("token")

if (!token) {
  location.href = "../login/index.html"
}

const nickName = document.querySelector(".user-name")
if (nickName) {
  nickName.innerHTML = "管理员"
}

const quitBtn = document.querySelector(".btn-logout")

if (quitBtn) {
  quitBtn.addEventListener("click", () => {
    if (confirm("确认退出登录？")) {
      localStorage.removeItem("token")
      location.href = "../login/index.html"
    }
  })
}