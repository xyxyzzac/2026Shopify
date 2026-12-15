/* OPS CRO 2026-12-01 (W19: B2 size guard) */
(function () {
  function supportsForm(form) {
    return form && form.getAttribute('action') && form.getAttribute('action').indexOf('/cart/add') !== -1;
  }
  function variantIdOf(form) {
    var hidden = form.querySelector('input[name="id"]');
    var sel = form.querySelector('select[name="id"]');
    return (hidden && hidden.value) || (sel && sel.value) || '';
  }
  function showHint(form) {
    var old = form.querySelector('.ops-size-hint');
    if (old) return;
    var p = document.createElement('p');
    p.className = 'ops-size-hint';
    p.setAttribute('role', 'alert');
    p.textContent = 'Please select a size.';
    var anchor = form.querySelector('select[name="id"]');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(p, anchor.nextSibling);
    else form.appendChild(p);
  }
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!supportsForm(form)) return;
    if (variantIdOf(form)) return;
    e.preventDefault();
    e.stopPropagation();
    showHint(form);
    var sel = form.querySelector('select[name="id"]');
    if (sel && sel.scrollIntoView && !form.closest('.hdt-sticky-atc')) {
      sel.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (sel.focus) sel.focus({ preventScroll: true });
    }
    return false;
  }, true);
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t && t.name === 'id' && t.form) {
      var hint = t.form.querySelector('.ops-size-hint');
      if (hint && t.value) hint.remove();
    }
  }, true);
})();
