// Đặt màu chủ đạo đã chọn trước khi trang hiện ra; đổi màu ở trang khác hay khung ngoài thì đổi theo
(function () {
  var apply = function () {
    var accent = 'moss';
    try {
      accent = JSON.parse(localStorage.getItem('study-hub-accent')) || accent;
    } catch (e) {}
    document.documentElement.dataset.accent = accent;
  };
  apply();
  addEventListener('storage', apply);
})();
