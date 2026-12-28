// The browser owns the state, including Esc, tab changes and OS-level exits.
// Request the whole document so both canvases, prompts and controls stay together.
export function fullscreenControl(doc, button, message, resize) {
  const root = doc.documentElement;
  const standard = typeof root.requestFullscreen === 'function';
  const enter = standard ? root.requestFullscreen : root.webkitRequestFullscreen;
  const leave = standard ? doc.exitFullscreen : doc.webkitExitFullscreen;
  const supported =
    typeof enter === 'function' &&
    typeof leave === 'function' &&
    (standard ? doc.fullscreenEnabled : doc.webkitFullscreenEnabled) !== false;
  const active = () => !!(doc.fullscreenElement || doc.webkitFullscreenElement);
  let busy = false;
  let timeout;
  function notice(text,camera=false) {
    clearTimeout(timeout);
    message.classList?.toggle('camera-note',camera);
    message.textContent = text;
    if (text) timeout = setTimeout(() => (message.textContent = ''), camera?1450:3200);
  }
  function reflect() {
    const on = active();
    const label = on ? '退出全屏' : '全屏';
    button.setAttribute('aria-pressed', String(on));
    button.querySelector('span').textContent = label;
    button.title = supported ? label + '（Alt + Enter）' : '此浏览器或页面未开放全屏';
    button.setAttribute('aria-disabled', String(!supported || busy));
  }
  async function toggle() {
    if (busy) return;
    if (!supported) {
      notice('当前页面不支持全屏，请在独立浏览器中打开游戏。');
      return;
    }
    busy = true;
    reflect();
    notice('');
    try {
      if (active()) await leave.call(doc);
      else await enter.call(root);
    } catch {
      notice(active()?'可按 Esc 退出全屏。':'浏览器未切入全屏。可按 F11 或从浏览器菜单进入全屏。');
    } finally {
      busy = false;
      reflect();
    }
  }
  function key(e) {
    if (e.type !== 'keydown' || e.isComposing || e.ctrlKey || e.metaKey) return false;
    const shortcut = e.altKey && (e.code === 'Enter' || e.code === 'NumpadEnter');
    const exit = !e.altKey && e.code === 'Escape' && active();
    if (!shortcut && !exit) return false;
    e.preventDefault();
    if (!e.repeat) void toggle();
    return true;
  }
  function changed() {
    reflect();
    resize();
  }
  doc.addEventListener(standard ? 'fullscreenchange' : 'webkitfullscreenchange', changed);
  button.addEventListener('click', (event) => {
    void toggle();
    // A keyboard or assistive-technology click must not discard focus.
    if (event.detail > 0) button.blur();
  });
  reflect();
  let anchor;
  return {
    active,
    notice,
    supported,
    enter: () => active() ? Promise.resolve() : toggle(),
    key,
    show(panel, { portrait, small, u }) {
      const layout = [portrait, small, u].join();
      if (anchor !== layout) {
        anchor = layout;
        button.style.setProperty('--edge-x', (portrait ? 42 : 53) * u + 'px');
        button.style.setProperty('--edge-y', (small ? 41 : 48) * u + 'px');
        button.style.setProperty('--ring', Math.max(30, 41 * u) + 'px');
      }
      const hidden = panel !== 'title' && panel !== 'pause' && panel !== 'options' && panel !== 'loading';
      if (button.hidden !== hidden) {
        if (hidden && doc.activeElement === button) doc.getElementById('script')?.focus({preventScroll:true});
        button.hidden = hidden;
      }
    },
  };
}
