/* OPS CRO 2026-12-01 (W19: B2 size guard) */
(function () {
  function supportsForm(form) {
    return form && form.getAttribute('action') && form.getAttribute('action').indexOf('/cart/add') !== -1;
  }
  function hasChosenVariant(form) {
    var id = form.querySelector('input[name="id"]');
    if (!id) return true;
    return !!id.value;
  }
  function showHint(form) {
    var host = form.querySelector('variant-selects') || form.querySelector('select[name="id"]') || form;
    var old = form.querySelector('.ops-size-hint');
    if (old) return;
    var p = document.createElement('p');
    p.className = 'ops-size-hint';
    p.setAttribute('role', 'alert');
    p.textContent = 'Please select a size.';
    (host.parentNode || form).insertBefore(p, host.nextSibling || null);
  }
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!supportsForm(form)) return;
    if (form.querySelector('.hdt-sticky-atc__form') || form.closest('.hdt-sticky-atc__form')) {
      if (!hasChosenVariant(form)) { e.preventDefault(); e.stopPropagation(); return false; }
      return;
    }
    if (!hasChosenVariant(form)) {
      e.preventDefault();
      e.stopPropagation();
      showHint(form);
      var first = form.querySelector('variant-selects, .hdt-product-form_value');
      if (first && first.scrollIntoView) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
  }, true);
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t && t.name === 'id') {
      var form = t.form;
      if (form) { var h = form.querySelector('.ops-size-hint'); if (h && t.value) h.remove(); }
    }
  }, true);
})();
