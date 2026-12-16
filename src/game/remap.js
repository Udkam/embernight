import { actions, slots, standard, layout, keyName, propose, applyLayout } from './layout.js';

export const leftoverTap=(opening,click,now)=>!!opening&&now-opening.at<650&&
  Math.hypot(opening.x-click.clientX,opening.y-click.clientY)<18;

// This modal sits over the paused settings screen. Its own navigation stays
// available even when every gameplay key has been changed.
export function bindingEditor(dialog, save, clear) {
  const find = (id) => dialog.querySelector('#' + id);
  const list = find('key-list'), status = find('key-status');
  const ask = find('key-question'), yes = find('key-yes'), no = find('key-no');
  const tabs = [...dialog.querySelectorAll('[data-device]')];
  let device = 0, capture, proposed, origin, openingTouch;
  function focus(button) {
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ block: 'nearest' });
  }
  function render() {
    tabs.forEach((button, i) => button.setAttribute('aria-pressed', String(i === device)));
    list.replaceChildren();
    for (const [id, label] of actions) {
      const fields = slots.filter((q) => q.action === id && q.device === device);
      if (!fields.length) continue;
      const row = document.createElement('div');
      const name = document.createElement('span');
      name.textContent = label;
      row.append(name);
      for (const [index, slot] of fields.entries()) {
        const key = document.createElement('button');
        key.type = 'button';
        key.dataset.slot = slot.id;
        const caption = keyName(layout[slot.id]);
        key.textContent = caption.replace('十字键 ', '');
        key.setAttribute('aria-label', label + (index ? ' 备用键 ' : ' 主键 ') + caption);
        key.onclick = () => {
          origin = slot.id;
          capture = slot;
          question('更改' + label, device ? '按下新的手柄键' : '按新键，或在此处按鼠标键');
        };
        row.append(key);
      }
      list.append(row);
    }
    list.scrollTop = 0;
    status.textContent = device ? '按键首位为主键。菜单沿用标准手柄布局。' : '首列为主键。菜单保留方向键、回车、Esc、T 和 1–4。';
  }
  function question(title, text, answer) {
    find('key-title').textContent = title;
    find('key-detail').textContent = text;
    yes.hidden = !answer;
    if (answer) yes.textContent = answer;
    ask.hidden = false;
    find('key-content').inert = true;
    focus(answer ? yes : no);
  }
  function dismiss() {
    capture = proposed = null;
    ask.hidden = true;
    find('key-content').inert = false;
    const source = origin ? list.querySelector('[data-slot="' + origin + '"]') : find('key-reset');
    focus(source);
    clear();
  }
  function commit(next) {
    if (!applyLayout(next)) return;
    const saved = save(layout);
    const scroll = list.scrollTop;
    render();
    list.scrollTop = scroll;
    dismiss();
    status.textContent = saved ? '已保存 · ' + (origin ? '按键和提示已更新' : '已恢复全部默认按键') : '当前有效，浏览器未能保存。';
  }
  function bind(code) {
    const { error, next, other } = propose(layout, capture, code);
    if (error) {
      find('key-detail').textContent = error;
      return;
    }
    if (!other || other.action === capture.action) return commit(next);
    const name = keyName(layout[other.id]);
    proposed = next;
    question(
      '互换按键？',
      name + ' 已用于' + other.label + '。互换后，' + capture.label + '用 ' + name +
        '，' + other.label + '用 ' + keyName(layout[capture.id]) + '。',
      '互换',
    );
    capture = null;
  }
  function back() {
    if (!ask.hidden) dismiss();
    else {
      dialog.close();
      clear();
    }
  }
  function navigate(dx, dy) {
    const buttons = [...dialog.querySelectorAll('button')].filter((b) =>
      !b.closest('[inert]') && b.getClientRects().length);
    const current = document.activeElement;
    if (!buttons.includes(current)) return focus(buttons[0]);
    const rect = (el) => {
      const r = el.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    };
    const [x, y] = rect(current);
    const cost = (el) => {
      const [a, b] = rect(el);
      const along = (a - x) * dx + (b - y) * dy;
      const across = Math.abs((a - x) * dy - (b - y) * dx);
      return along > 1 ? along + across * 3.5 : Infinity;
    };
    const near = buttons.sort((a, b) => cost(a) - cost(b))[0];
    if (near && Number.isFinite(cost(near))) focus(near);
  }
  tabs.forEach((button, i) => button.onclick = () => {
    device = i;
    render();
    focus(button);
  });
  find('key-back').onclick = back;
  find('key-reset').onclick = () => {
    origin = null;
    proposed = standard;
    question('恢复默认按键？', '键鼠和手柄将恢复默认。进度、声音与其余设置保持不变。', '恢复默认');
  };
  no.onclick = back;
  yes.onclick = () => { if (proposed) commit(proposed); };
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); back(); });
  dialog.addEventListener('contextmenu',(e)=>e.preventDefault());
  // The canvas opens settings on pointerdown. On touch Chromium can send
  // the ensuing synthetic click to the newly visible button underneath.
  // A fresh pointerdown in the dialog always belongs to a deliberate tap.
  dialog.addEventListener('pointerdown',()=>{openingTouch=null},true);
  dialog.addEventListener('click',e=>{
    const fromCanvas=leftoverTap(openingTouch,e,performance.now());
    openingTouch=null;
    if(fromCanvas){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  ask.addEventListener('pointerdown', (e) => {
    if (!capture || device || e.pointerType !== 'mouse' || e.target.closest('button')) return;
    e.preventDefault();
    bind('Mouse' + e.button);
  });
  dialog.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      if (!e.repeat) back();
    } else if (capture) {
      e.preventDefault();
      if (!device && !e.repeat) bind(e.code);
    } else if (e.code.startsWith('Arrow')) {
      e.preventDefault();
      navigate(Number(e.code === 'ArrowRight') - Number(e.code === 'ArrowLeft'),
        Number(e.code === 'ArrowDown') - Number(e.code === 'ArrowUp'));
    }
  });
  return {
    open(usePad,fromTouch=null) {
      openingTouch=fromTouch;
      device = usePad ? 1 : 0;
      clear();
      render();
      dialog.showModal();
      focus(list.querySelector('button'));
    },
    get active() { return dialog.open; },
    gamepad(frame, pressed) {
      if (capture && device && pressed) return bind(Math.log2(pressed & -pressed));
      if (frame.commands.includes('back')) return back();
      if (frame.nav) navigate(...frame.nav);
      if (frame.commands.includes('accept')) document.activeElement?.click();
    },
  };
}
