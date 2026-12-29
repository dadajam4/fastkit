// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { scrollBy, ScrollOptions } from '../scroll';

describe('aborting a scroll by user input', () => {
  let container: HTMLElement;
  let cancelScroll: (() => void) | undefined;

  beforeEach(() => {
    container = document.createElement('div');
    // jsdom has no layout, so give the container something to scroll.
    Object.defineProperty(container, 'scrollHeight', { value: 5000 });
    document.body.appendChild(container);
  });

  afterEach(() => {
    cancelScroll?.();
    cancelScroll = undefined;
    container.remove();
  });

  function start(options: ScrollOptions = {}) {
    const onCancel = vi.fn();
    const result = scrollBy(0, 1000, { container, onCancel, ...options });
    cancelScroll = () => result.cancel();
    return { onCancel, result };
  }

  function press(
    type: 'keydown' | 'keyup',
    keyCode: number,
    target: Element = container,
  ) {
    const event = new KeyboardEvent(type, { keyCode, bubbles: true });
    // jsdom does not derive `which` from `keyCode`.
    Object.defineProperty(event, 'which', { value: keyCode });
    target.dispatchEvent(event);
    return event;
  }

  it('reaches the target when the key that started it is released', async () => {
    const onDone = vi.fn();
    const { onCancel, result } = start({ duration: 50, onDone });
    press('keyup', 13);
    await result.promise;
    expect(onCancel).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(container.scrollTop).toBe(1000);
  });

  it.each([
    ['Tab', 9],
    ['Enter', 13],
    ['Shift', 16],
    ['Escape', 27],
    ['a', 65],
  ])('is not aborted by %s', (_, keyCode) => {
    const { onCancel } = start();
    press('keydown', keyCode);
    press('keyup', keyCode);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it.each([
    ['Space', 32],
    ['PageUp', 33],
    ['PageDown', 34],
    ['End', 35],
    ['Home', 36],
    ['ArrowLeft', 37],
    ['ArrowUp', 38],
    ['ArrowRight', 39],
    ['ArrowDown', 40],
  ])('is aborted when %s is pressed', (_, keyCode) => {
    const { onCancel } = start();
    const event = press('keydown', keyCode);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onCancel.mock.calls[0][0].abortEventSource).toBe(event);
  });

  it.each(['input', 'textarea', 'select'])(
    'is not aborted by a scroll key pressed in <%s>',
    (tagName) => {
      const field = document.createElement(tagName);
      container.appendChild(field);
      const { onCancel } = start();
      press('keydown', 40, field);
      expect(onCancel).not.toHaveBeenCalled();
    },
  );

  it('is not aborted by a scroll key pressed in editable content', () => {
    const editable = document.createElement('div');
    // jsdom does not implement `isContentEditable`.
    Object.defineProperty(editable, 'isContentEditable', { value: true });
    container.appendChild(editable);
    const { onCancel } = start();
    press('keydown', 40, editable);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it.each(['wheel', 'touchmove', 'mousedown'])(
    'is still aborted by %s',
    (type) => {
      const { onCancel } = start();
      container.dispatchEvent(new Event(type, { bubbles: true }));
      expect(onCancel).toHaveBeenCalledTimes(1);
    },
  );

  it('is not aborted by a scroll key when not cancelable', () => {
    const { onCancel } = start({ cancelable: false });
    press('keydown', 40);
    expect(onCancel).not.toHaveBeenCalled();
  });
});
