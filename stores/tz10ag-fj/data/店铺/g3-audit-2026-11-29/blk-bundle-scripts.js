<script>
(function(){
  var root = document.querySelector('.gmx-bundle');
  if (!root || root.dataset.ready) return;
  root.dataset.ready = '1';
  var tiers = root.querySelectorAll('.gmx-tier');
  var sel = root.querySelector('.gmx-model-select');
  var selWrap = sel ? sel.closest('.gmx-tier__extra') : null;
  var extNode = selWrap ? selWrap.parentNode : null;
  function qtyInput(){
    return document.querySelector('form[action*="/cart/add"] input[name="quantity"]') || document.querySelector('.hdt-quantity input[name="quantity"]') || document.querySelector('input[name="quantity"]');
  }
  function apply(n){
    var q = qtyInput();
    if (!q) return;
    q.value = n;
    q.dispatchEvent(new Event('input', { bubbles: true }));
    q.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function pickerButtons(){
    var list = document.querySelector('hdt-variant-picker hdt-richlist');
    return list ? list.querySelectorAll('button[role=option]') : document.querySelectorAll('.hdt-product-form__input.is-style-color button[role=option]');
  }
  function clickModel(name){
    var btns = pickerButtons();
    for (var i = 0; i < btns.length; i++) {
      if ((btns[i].textContent || '').trim() === name) {
        if (btns[i].getAttribute('aria-selected') !== 'true') btns[i].click();
        return true;
      }
    }
    return false;
  }
  function syncSelect(){
    if (!sel) return;
    var btns = pickerButtons();
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].getAttribute('aria-selected') === 'true') { sel.value = (btns[i].textContent || '').trim(); return; }
    }
  }
  tiers.forEach(function(t){
    t.addEventListener('click', function(e){
      if (e.target && (e.target.tagName === 'SELECT' || e.target.tagName === 'OPTION')) return;
      tiers.forEach(function(x){ x.classList.remove('gmx-tier--on'); });
      t.classList.add('gmx-tier--on');
      t.querySelector('input').checked = true;
      apply(t.dataset.qty);
    });
  });
  if (sel){
    if (sel.value) clickModel(sel.value);
    sel.addEventListener('change', function(){
      var v = sel.value;
      clickModel(v);
      var m = document.querySelector('[data-oil-model]');
      if (m) m.textContent = v;
    });
    // 主题选择器（隐藏）被其它逻辑改动时，反向下拉框
    document.addEventListener('click', function(e){
      var t = e.target && e.target.closest ? e.target.closest('button[role=option]') : null;
      if (t) setTimeout(syncSelect, 60);
    }, true);
    setTimeout(syncSelect, 400);
  }
  // 移动端：Buy 1 卡内的下拉行不参与「整卡点击」时的数量切换
  if (extNode) extNode.addEventListener('click', function(e){ e.stopPropagation(); });
})();
</script>