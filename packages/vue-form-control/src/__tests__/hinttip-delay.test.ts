// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { defineComponent, h } from 'vue';
import { mount } from '@vue/test-utils';
import {
  createFormNodeWrapperEmits,
  createFormNodeWrapperProps,
  useFormNodeWrapper,
  FormNodeWrapper,
  type FormNodeWrapperContext,
  type FormNodeWrapperHinttipDelay,
} from '../composables/wrapper';
import { VueFormService } from '../service';
import { FormServiceInjectionKey } from '../injections';

function mountWrapper(hinttipDelay?: FormNodeWrapperHinttipDelay) {
  let captured!: FormNodeWrapper;
  const Wrapper = defineComponent({
    name: 'TestHinttipWrapper',
    props: createFormNodeWrapperProps(),
    emits: createFormNodeWrapperEmits(),
    setup(props, ctx) {
      captured = useFormNodeWrapper(
        props,
        ctx as unknown as FormNodeWrapperContext,
      );
      return () => h('div');
    },
  });

  mount(Wrapper, {
    props: hinttipDelay === undefined ? {} : { hinttipDelay },
    global: {
      provide: {
        [FormServiceInjectionKey as symbol]: new VueFormService(),
      },
    },
  });

  return captured;
}

describe('FormNodeWrapper.hinttipDelay', () => {
  it('returns undefined when the prop is omitted', () => {
    expect(mountWrapper().hinttipDelay).toBeUndefined();
  });

  it('preserves explicit numeric and click values including 0', () => {
    expect(mountWrapper(0).hinttipDelay).toBe(0);
    expect(mountWrapper(250).hinttipDelay).toBe(250);
    expect(mountWrapper('click').hinttipDelay).toBe('click');
  });
});
