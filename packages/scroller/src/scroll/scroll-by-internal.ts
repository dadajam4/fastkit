import BezierEasing, { EasingFunction } from '../bezier-easing';
import { removeUndef } from '@fastkit/helpers';
import easings, { EasingValues } from './easings';
import {
  ScrollResult,
  ScrollCallbackValues,
  ScrollOptions,
  defaultSettings,
} from './schema';
import {
  $,
  on,
  off,
  getContainerDimension,
  HTMLElementEventMapKey,
  error,
} from './util';
import { PreventScrollElement, SCROLLABLE_KEY_CODES } from '../prevent-scroll';

interface ComputedValues {
  $container: HTMLElement;
  initialX: number;
  initialY: number;
  targetX: number;
  targetY: number;
}

const abortEvents: HTMLElementEventMapKey[] = [
  'mousedown',
  'wheel',
  'DOMMouseScroll',
  'mousewheel',
  'keydown',
  'touchmove',
];

/**
 * Whether the key press is meant to scroll the page. Browsers interrupt their
 * native smooth scroll only for these keys, not for keys such as Enter or Shift.
 */
function isScrollKeydown(e: KeyboardEvent): boolean {
  const target = e.target as HTMLElement | null;
  if (
    target &&
    (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) ||
      target.isContentEditable)
  ) {
    return false;
  }
  return SCROLLABLE_KEY_CODES.includes(e.which);
}

export function scroll(
  diffX: number,
  diffY: number,

  options: ScrollOptions = {},
  _computedValues?: ComputedValues,
): ScrollResult {
  let $container: HTMLElement;
  let initialX: number;
  let initialY: number;
  let targetX: number;
  let targetY: number;

  const _options = { ...defaultSettings, ...removeUndef(options) };
  const {
    container,
    duration,
    easing,
    cancelable,
    onProgress,
    onCancel,
    onDone,
  } = _options;

  const x = diffX !== 0;
  const y = diffY !== 0;

  if (_computedValues) {
    $container = _computedValues.$container;
    initialX = _computedValues.initialX;
    initialY = _computedValues.initialY;
    targetX = _computedValues.targetX;
    targetY = _computedValues.targetY;
  } else {
    $container = $(container) as HTMLElement;
    if (!$container) throw error(`missing container ${container}`);
    initialX = $container.scrollLeft;
    initialY = $container.scrollTop;
    targetX = initialX + diffX;
    targetY = initialY + diffY;
  }

  // compute overflow and adjust values
  const { scrollWidth, scrollHeight } = $container;
  const { width, height } = getContainerDimension($container);
  const overflowX = targetX + width - scrollWidth;
  const overflowY = targetY + height - scrollHeight;
  if (overflowX > 0) {
    diffX -= overflowX;
    targetX -= overflowX;
  }
  if (overflowY > 0) {
    diffY -= overflowY;
    targetY -= overflowY;
  }

  //
  // Setup Temporary values
  //
  // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
  let doneResolver: Function;
  let timeStart = 0;
  let timeElapsed: number;

  const callbackValues: ScrollCallbackValues = {
    container: $container,
    progress: 0,
    aborted: false,
    abortEventSource: null,
  };

  const result: ScrollResult = {
    cancel: canceller,
    promise: new Promise((resolve) => {
      doneResolver = resolve;
    }),
    plans: {
      x: diffX,
      y: diffY,
    },
  };

  //
  // processes
  //
  if (
    (diffY === 0 && diffX === 0) ||
    !!($container as PreventScrollElement).__ps_ctx__
  )
    return initialAbort();

  // setup easings
  let easingValues: EasingValues;
  if (!easing) {
    easingValues = easings.ease;
  } else if (typeof easing === 'string') {
    easingValues = easings[_options.easing];
  } else {
    easingValues = easing;
  }
  const easingFn: EasingFunction = BezierEasing.apply(
    BezierEasing,
    easingValues,
  );

  on($container, abortEvents, abortFn, { passive: true });
  window.requestAnimationFrame(step);
  return result;

  //
  // inner methods
  //
  function doneResolve(): void {
    doneResolver();
  }

  function canceller(e: Event | null = null, checkCancelable = false) {
    if (checkCancelable && !cancelable) return;
    off($container, abortEvents, abortFn);
    callbackValues.abortEventSource = e;
    callbackValues.aborted = true;
    onCancel && onCancel(callbackValues);
  }

  function abortFn(e: Event) {
    if (e.type === 'keydown' && !isScrollKeydown(e as KeyboardEvent)) return;
    canceller(e, true);
  }

  function initialAbort(e: Event | null = null) {
    canceller(e);
    doneResolve();
    return result;
  }

  function step(timestamp: number): void {
    if (callbackValues.aborted) return done();
    if (!timeStart) timeStart = timestamp;

    timeElapsed = timestamp - timeStart;

    let progress = Math.min(timeElapsed / duration, 1);
    progress = easingFn(progress);
    callbackValues.progress = progress;

    topLeft(initialY + diffY * progress, initialX + diffX * progress);
    onProgress && onProgress(callbackValues);

    timeElapsed < duration ? window.requestAnimationFrame(step) : done();
  }

  function topLeft(top: number, left: number) {
    if (y) $container.scrollTop = top;
    if (x) $container.scrollLeft = left;
  }

  function done() {
    if (!callbackValues.aborted) topLeft(targetY, targetX);
    timeStart = 0;
    off($container, abortEvents, abortFn);
    callbackValues.progress = 1;
    doneResolve();
    if (!callbackValues.aborted && onDone) onDone(callbackValues);
  }
}
