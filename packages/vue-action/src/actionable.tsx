import { type SetupContext, computed, mergeProps, ref } from 'vue';
import {
  RouterLink,
  useRouter,
  type Router,
  type RouteLocationRaw,
} from 'vue-router';
import { withCtx } from '@fastkit/vue-utils';
import type {
  UseActionableOptions,
  Actionable,
  ActionableInheritProps,
  ActionableTag,
  ActionableRouterLinkProps,
  RouterLinkPropKey,
  CustomRouterLinkPropKey,
  ActionableRouterLinkSettings,
} from './schema';
import { resolveRelativeLocationRaw, isExternalLocation } from './utils';
import { DEFAULT_ACTIVE_CLASS, DEFAULT_EXACT_ACTIVE_CLASS } from './constants';
import {
  useActionableResolvedAttrs,
  applyActionableRenderWrappers,
} from './resolver';

let _defaultRouterLink = RouterLink;

export type RouteActionHandler = (
  to: RouteLocationRaw,
  router: Router,
) => RouteLocationRaw | ReturnType<Router['resolve']> | undefined;

let _routeActionHandler: RouteActionHandler | undefined;

/**
 * Register a handler that resolves the navigation target on click.
 *
 * Only used when the RouterLink component does not provide `navigate` to its slot.
 * Otherwise the RouterLink navigates to the location it resolved for `href`.
 *
 * @param handler - Route action handler
 */
export const registerRouteActionHandler = (handler: RouteActionHandler) => {
  _routeActionHandler = handler;
};

const _ROUTER_PROP_KEYS: RouterLinkPropKey[] = [
  'activeClass',
  'ariaCurrentValue',
  'custom',
  'exactActiveClass',
  'replace',
  'to',
];

const ACTIONABLE_ROUTER_PROP_KEYS = [..._ROUTER_PROP_KEYS];

export function setDefaultRouterLink(
  Component: typeof RouterLink,
  customPropKeys?: CustomRouterLinkPropKey[],
) {
  _defaultRouterLink = Component;
  if (customPropKeys) {
    ACTIONABLE_ROUTER_PROP_KEYS.push(...(customPropKeys as any));
  }
}

const noop = () => {};

type RouterLinkNavigate = () => unknown;

/**
 * Attributes of a disabled link.
 *
 * `<a>` has no `disabled` attribute. Without `href` the link cannot be followed by
 * any means (modifier keys, middle click, `target`), and `role` keeps it announced
 * as a link, since an `<a>` without `href` has no link role.
 */
const DISABLED_LINK_ATTRS = {
  role: 'link',
  'aria-disabled': 'true',
} as const;

const isRightClick = (ev: PointerEvent) =>
  ev.button !== undefined && ev.button !== 0;

const isWithControlKey = (ev: PointerEvent) =>
  !!(ev.metaKey || ev.altKey || ev.ctrlKey || ev.shiftKey);

const unWrapFn = (
  source: string | undefined | (() => string | undefined),
): string | undefined => (typeof source === 'function' ? source() : source);

const normalizeBoolean = <T extends boolean | string | undefined>(
  value: T,
): T | boolean => {
  if ((value as any) === '') return true;
  return value;
};

let _defaultActionableClassName: string | undefined;

export function setDefaultActionableClassName(className: string) {
  _defaultActionableClassName = className;
}

export function useActionable(
  setupContext: SetupContext<any>,
  opts: UseActionableOptions = {},
): Actionable {
  const router = useRouter();
  const getAttrs = useActionableResolvedAttrs({
    setupContext,
    router,
  });
  const guardInProgress = ref(false);
  const states = computed<Omit<Actionable, 'guardInProgress' | 'router'>>(
    () => {
      const [ctxAttrs, customProps] = getAttrs();
      const props: ActionableInheritProps = { ...ctxAttrs };

      const disabledClass = unWrapFn(opts.disabledClass);
      const hasActionClass = unWrapFn(opts.hasActionClass);
      const actionableClass = unWrapFn(opts.actionableClass);
      const guardInProgressClass = unWrapFn(opts.guardInProgressClass);
      const propsDisabledClass = unWrapFn(props.disabledClass);
      const propsHasActionClass = unWrapFn(props.hasActionClass);
      const propsActionableClass = unWrapFn(props.actionableClass);
      const propsGuardInProgressClass = unWrapFn(props.guardInProgressClass);

      delete ctxAttrs.disabledClass;
      delete ctxAttrs.hasActionClass;
      delete ctxAttrs.actionableClass;
      delete ctxAttrs.guardInProgressClass;
      delete ctxAttrs.tag;
      delete ctxAttrs.href;
      delete ctxAttrs.target;
      delete ctxAttrs.rel;
      delete ctxAttrs.name;
      delete ctxAttrs.hreflang;
      delete ctxAttrs.download;
      delete ctxAttrs.media;
      delete ctxAttrs.ping;
      delete ctxAttrs.referrerpolicy;
      delete ctxAttrs.type;
      delete ctxAttrs.linkFallbackTag;
      delete ctxAttrs.onClick;
      delete ctxAttrs.guard;

      const { guard, onClick, onMouseenter, onMouseover, onContextmenu } =
        props;
      const disabled = normalizeBoolean(props.disabled);

      const linkFallbackTag = opts.linkFallbackTag || props.linkFallbackTag;
      const fallbackTag =
        typeof linkFallbackTag === 'function'
          ? linkFallbackTag()
          : linkFallbackTag;

      const { tag } = props;
      // A `to` with a protocol cannot be resolved by the router, so render it as `href`
      const externalTo =
        typeof props.to === 'string' && isExternalLocation(props.to)
          ? props.to
          : undefined;
      const to = externalTo ? undefined : props.to;
      const href = externalTo ?? props.href;
      let Tag: ActionableTag;

      const dynamicAttrs: Record<string, unknown> = {};
      let routerLink: ActionableRouterLinkSettings | undefined;

      const ariaDisabled =
        (ctxAttrs as any).ariaDisabled ?? (ctxAttrs as any)['aria-disabled'];
      const isDisabled = !!(
        disabled ||
        ariaDisabled === '' ||
        ariaDisabled === 'true'
      );

      let hasAction = !!(
        onClick ||
        to ||
        href ||
        onMouseenter ||
        onMouseover ||
        onContextmenu
      );
      const actionable = hasAction && !isDisabled;

      let action:
        ((ev: PointerEvent, navigate?: RouterLinkNavigate) => void) | undefined;

      const handleClick = async (
        ev: PointerEvent,
        navigate?: RouterLinkNavigate,
      ): Promise<void> => {
        if (ev.defaultPrevented || isRightClick(ev)) return;
        if (href || to) {
          if (isWithControlKey(ev) || props.target) {
            // The browser handles the navigation. Pass the original event, not a
            // copy, so that `preventDefault()` in `onClick` can cancel it.
            // `guard` is async and cannot hold the navigation back, so it is not called.
            if (!isDisabled && onClick) onClick(ev);
            return;
          }
          ev?.preventDefault();
        }

        if (isDisabled || guard) {
          ev.preventDefault?.();
        }
        if (isDisabled) return;

        if (guard) {
          try {
            guardInProgress.value = true;
            const guardResult = await guard(ev);
            guardInProgress.value = false;
            if (guardResult === false) {
              return;
            }
          } catch (err) {
            guardInProgress.value = false;
            throw err;
          }
        }

        const finalEvent = ev.defaultPrevented
          ? new PointerEvent(ev.type, ev)
          : ev;

        if (onClick) {
          onClick(finalEvent);
          if (finalEvent.defaultPrevented) return;
        }

        action && action(finalEvent, navigate);
      };

      let attrs = {
        ...(typeof opts.attrs === 'function'
          ? opts.attrs({ disabled: isDisabled })
          : opts.attrs),
      };

      if (to || href) {
        dynamicAttrs.target = props.target;
      }

      if (to) {
        Tag = opts.RouterLink || _defaultRouterLink;
        const routerLinkProps: ActionableRouterLinkProps = {};

        for (const customPropKey of ACTIONABLE_ROUTER_PROP_KEYS) {
          routerLinkProps[customPropKey] = (props as any)[customPropKey];
          delete ctxAttrs[customPropKey];
        }

        const _to = resolveRelativeLocationRaw(
          to,
          router.currentRoute.value.path,
        );

        routerLinkProps.to = _to;

        const activeClass = [
          routerLinkProps.activeClass,
          opts.activeClass || DEFAULT_ACTIVE_CLASS,
        ];
        const exactActiveClass = [
          routerLinkProps.exactActiveClass,
          opts.exactActiveClass || DEFAULT_EXACT_ACTIVE_CLASS,
        ];

        action = (_ev, navigate) => {
          if (navigate) {
            // Called without the event: its default is already prevented, and
            // Vue Router's `navigate` ignores events whose default is prevented.
            return Promise.resolve(navigate()).catch(noop);
          }
          const target = _routeActionHandler?.(_to, router) ?? _to;
          return router[routerLinkProps.replace ? 'replace' : 'push'](
            target,
            // avoid uncaught errors are they are logged anyway
          ).catch(noop);
        };

        // @TODO 1. This is support for cases where the href cannot be obtained when used in conjunction with nuxt-i18n.
        let _resolvedHref: string | undefined;

        const slots: ActionableRouterLinkSettings['slots'] = (children) => ({
          default: withCtx(({ href, navigate, isActive, isExactActive }) => {
            const classes = [
              isActive && activeClass,
              isExactActive && exactActiveClass,
            ];

            // @TODO 1. This is support for cases where the href cannot be obtained when used in conjunction with nuxt-i18n.
            if (!href && !isDisabled) {
              if (_resolvedHref === undefined) {
                _resolvedHref = router.resolve(_to).href;
              }
              href = _resolvedHref;
            }
            return (
              <a
                {...attrs}
                class={classes}
                {...(isDisabled ? DISABLED_LINK_ATTRS : { href })}
                onClick={(ev: PointerEvent) => handleClick(ev, navigate)}>
                {children}
              </a>
            );
          }),
        });

        routerLink = {
          props: routerLinkProps,
          slots,
        };
      } else if (href) {
        if (externalTo) {
          for (const routerPropKey of ACTIONABLE_ROUTER_PROP_KEYS) {
            delete ctxAttrs[routerPropKey];
          }
        }
        Tag = tag || 'a';
        Object.assign(
          dynamicAttrs,
          isDisabled ? DISABLED_LINK_ATTRS : { href },
        );
        dynamicAttrs.rel = props.rel;
        dynamicAttrs.download = normalizeBoolean(props.download);
        dynamicAttrs.media = props.media;
        dynamicAttrs.ping = props.ping;
        dynamicAttrs.referrerpolicy = props.referrerpolicy;

        if (guard || onClick) {
          action = (ev) => {
            const { target } = dynamicAttrs;
            if (!target) {
              location.href = href;
            } else {
              window.open(
                href,
                target as any,
                dynamicAttrs.referrerpolicy as any,
              );
            }
          };
          attrs.onClick = handleClick;
        }
      } else {
        Tag = tag || (!!props.type && 'button') || fallbackTag || 'button';
        if (Tag === 'button') {
          dynamicAttrs.type = props.type || 'button';
          hasAction = true;
        }

        if (guard || onClick) {
          attrs.onClick = handleClick;
        }
      }

      const classes = [];
      if (props.class) {
        classes.push(props.class);
      }

      isDisabled && classes.push(disabledClass, propsDisabledClass);
      hasAction && classes.push(hasActionClass, propsHasActionClass);
      actionable &&
        classes.push(
          actionableClass,
          propsActionableClass || _defaultActionableClassName,
        );
      guardInProgress.value &&
        classes.push(guardInProgressClass, propsGuardInProgressClass);

      attrs = mergeProps(attrs, ctxAttrs, dynamicAttrs, {
        class: classes,
      });

      if (to || href || (!attrs.disabled && attrs.disabled !== '')) {
        delete attrs.disabled;
      }

      if (!attrs.hreflang) {
        delete attrs.hreflang;
      }

      if (!attrs.download) {
        delete attrs.download;
      }

      const render: Actionable['render'] = (children) => {
        const vnode = routerLink ? (
          <Tag
            {...routerLink.props}
            custom
            v-slots={routerLink.slots(children)}
          />
        ) : (
          <Tag {...attrs}>{children}</Tag>
        );

        return applyActionableRenderWrappers(customProps, vnode, props);
      };

      return {
        Tag,
        attrs,
        routerLink,
        disabled: isDisabled,
        hasAction,
        actionable,
        render,
      };
    },
  );

  return {
    get router() {
      return router;
    },
    get Tag() {
      return states.value.Tag;
    },
    get attrs() {
      return states.value.attrs;
    },
    get routerLink() {
      return states.value.routerLink;
    },
    get disabled() {
      return states.value.disabled;
    },
    get hasAction() {
      return states.value.hasAction;
    },
    get actionable() {
      return states.value.actionable;
    },
    get guardInProgress() {
      return guardInProgress.value;
    },
    get render() {
      return states.value.render;
    },
  };
}
