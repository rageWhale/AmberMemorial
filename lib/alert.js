//BS 的 Alert 警告框函数，2秒后自动消失
/**
 * 需要先准备 alert 样式相关的 DOM
 * @param {*} isSuccess 成功 true，失败 false
 * @param {*} msg 提示消息
 */
function myAlert(status, msg) {
  const myAlert = document.querySelector('.alert')
  myAlert.classList.add(status ? 'alert-success' : 'alert-danger')
  myAlert.innerHTML = msg
  myAlert.classList.add('show')

  setTimeout(() => {
    myAlert.classList.remove(status ? 'alert-success' : 'alert-danger')
    myAlert.innerHTML = ''
    myAlert.classList.remove('show')
  }, 2000)
}