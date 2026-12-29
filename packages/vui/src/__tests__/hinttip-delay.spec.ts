// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { defineComponent, h } from 'vue';
import { mount } from '@vue/test-utils';
import {
  FormServiceInjectionKey,
  VueFormService,
  type FormNodeWrapperHinttipDelay,
} from '@fastkit/vue-form-control';
import { VFormControl } from '../components/VFormControl/VFormControl';
import { VuiInjectionKey } from '../injections';
import {
  mergeVuiServiceUISettings,
  type RawVuiServiceUISettings,
  type VuiService,
  type VuiServiceUISettings,
} from '../service';

const BASE_UI_SETTINGS = {
  primaryScope: 'primary',
  plainVariant: 'plain',
  containedVariant: 'contained',
  warningScope: 'warning',
  errorScope: 'error',
  buttonDefault: {
    color: 'primary',
    variant: 'contained',
  },
  tabDefault: {
    color: 'primary',
  },
} as unknown as VuiServiceUISettings;

function createVuiMock(uiOverrides?: RawVuiServiceUISettings) {
  const uiSettings = mergeVuiServiceUISettings(BASE_UI_SETTINGS, uiOverrides);
  return {
    setting: (key: keyof VuiServiceUISettings) => uiSettings[key],
    icon: () => 'help',
    getRequiredChip: () => '*',
  } as unknown as VuiService;
}

function mountFormControl(options: {
  propDelay?: FormNodeWrapperHinttipDelay;
  settingDelay?: FormNodeWrapperHinttipDelay;
}) {
  const receivedTooltipProps: {
    openOnHover?: boolean;
    openDelay?: number;
  } = {};

  const VTooltipStub = defineComponent({
    name: 'VTooltip',
    inheritAttrs: false,
    setup(_props, ctx) {
      return () => {
        receivedTooltipProps.openOnHover = ctx.attrs.openOnHover as
          boolean | undefined;
        receivedTooltipProps.openDelay = ctx.attrs.openDelay as
          number | undefined;
        return h('div', { class: 'v-tooltip-stub' });
      };
    },
  });

  mount(VFormControl, {
    props: {
      label: 'Field',
      hint: 'Helpful text',
      hinttip: true,
      ...(options.propDelay === undefined
        ? {}
        : { hinttipDelay: options.propDelay }),
    },
    global: {
      provide: {
        [FormServiceInjectionKey as symbol]: new VueFormService(),
        [VuiInjectionKey as symbol]: createVuiMock(
          options.settingDelay === undefined
            ? undefined
            : { hinttipDelay: options.settingDelay },
        ),
      },
      stubs: {
        VTooltip: VTooltipStub,
      },
    },
  });

  return receivedTooltipProps;
}

describe('vui hinttipDelay UI setting', () => {
  it('retains 0, positive numbers, and click when merging UI settings', () => {
    expect(
      mergeVuiServiceUISettings(BASE_UI_SETTINGS, { hinttipDelay: 0 })
        .hinttipDelay,
    ).toBe(0);
    expect(
      mergeVuiServiceUISettings(BASE_UI_SETTINGS, { hinttipDelay: 250 })
        .hinttipDelay,
    ).toBe(250);
    expect(
      mergeVuiServiceUISettings(BASE_UI_SETTINGS, { hinttipDelay: 'click' })
        .hinttipDelay,
    ).toBe('click');
    expect(
      mergeVuiServiceUISettings(
        { ...BASE_UI_SETTINGS, hinttipDelay: 150 },
        { hinttipDelay: undefined },
      ).hinttipDelay,
    ).toBe(150);
  });

  it('defaults to 500 when neither prop nor UI setting is set', () => {
    expect(mountFormControl({})).toEqual({
      openOnHover: true,
      openDelay: 500,
    });
  });

  it('falls back to the UI setting when the prop is omitted', () => {
    expect(mountFormControl({ settingDelay: 200 })).toEqual({
      openOnHover: true,
      openDelay: 200,
    });
    expect(mountFormControl({ settingDelay: 0 })).toEqual({
      openOnHover: true,
      openDelay: 0,
    });
    expect(mountFormControl({ settingDelay: 'click' })).toEqual({
      openOnHover: false,
      openDelay: undefined,
    });
  });

  it('prefers an explicit prop over the UI setting, including 0', () => {
    expect(mountFormControl({ propDelay: 0, settingDelay: 200 })).toEqual({
      openOnHover: true,
      openDelay: 0,
    });
    expect(mountFormControl({ propDelay: 120, settingDelay: 'click' })).toEqual(
      {
        openOnHover: true,
        openDelay: 120,
      },
    );
    expect(mountFormControl({ propDelay: 'click', settingDelay: 200 })).toEqual(
      {
        openOnHover: false,
        openDelay: undefined,
      },
    );
  });
});
