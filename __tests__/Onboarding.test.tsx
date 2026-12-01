import React from 'react';
import type { ReactElement } from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import type { ReactTestRenderer as Renderer } from 'react-test-renderer';
import { AccessibilityInfo, BackHandler } from 'react-native';

import { OnboardingScreen } from '@/features/onboarding';
import { CreateFirstPlanScreen } from '@/features/monthly-plans';

const mounted: Renderer[] = [];

beforeEach(() => {
  jest
    .spyOn(AccessibilityInfo, 'announceForAccessibility')
    .mockImplementation(() => {});
});

afterEach(async () => {
  await act(() => mounted.splice(0).forEach(renderer => renderer.unmount()));
  jest.restoreAllMocks();
});

async function render(element: ReactElement) {
  let renderer!: Renderer;
  await act(() => {
    renderer = ReactTestRenderer.create(element);
  });
  mounted.push(renderer);
  return renderer;
}

function button(renderer: Renderer, label: string) {
  const match = renderer.root.findAll(
    node =>
      node.props.accessibilityLabel === label &&
      typeof node.props.onPress === 'function',
  )[0];
  if (!match) {
    throw new Error(`Missing button: ${label}`);
  }
  return match;
}

async function press(renderer: Renderer, label: string) {
  await act(() => button(renderer, label).props.onPress());
}

function progress(renderer: Renderer) {
  return renderer.root.findAll(
    node => node.props.accessibilityLabel === 'Onboarding progress',
  )[0].props.accessibilityValue;
}

test('starts at Welcome, announces the step, and hides Back', async () => {
  const onComplete = jest.fn();
  const renderer = await render(<OnboardingScreen onComplete={onComplete} />);
  expect(progress(renderer)).toEqual({
    min: 1,
    max: 3,
    now: 1,
    text: 'Step 1 of 3',
  });
  expect(
    renderer.root.findAll(
      node => node.props.accessibilityLabel === 'Small Habits. Big Changes.',
    ).length,
  ).toBeGreaterThan(0);
  expect(
    renderer.root.findAll(node => node.props.accessibilityLabel === 'Back'),
  ).toHaveLength(0);
  expect(AccessibilityInfo.announceForAccessibility).toHaveBeenLastCalledWith(
    'Step 1 of 3. Welcome.',
  );
  expect(onComplete).not.toHaveBeenCalled();
});

test('Next and Back update the visible content, action, and accessible step', async () => {
  const onComplete = jest.fn();
  const renderer = await render(<OnboardingScreen onComplete={onComplete} />);
  await press(renderer, 'Get Started');
  expect(progress(renderer).now).toBe(2);
  expect(
    renderer.root.findAll(
      node => node.props.accessibilityLabel === 'One Plan. Every Day.',
    ).length,
  ).toBeGreaterThan(0);
  expect(AccessibilityInfo.announceForAccessibility).toHaveBeenLastCalledWith(
    'Step 2 of 3. Plan Your Month.',
  );
  await press(renderer, 'Continue');
  expect(progress(renderer).now).toBe(3);
  expect(
    renderer.root.findAll(
      node => node.props.accessibilityLabel === "See How Far You've Come.",
    ).length,
  ).toBeGreaterThan(0);
  expect(onComplete).not.toHaveBeenCalled();
  await press(renderer, 'Back');
  expect(progress(renderer).now).toBe(2);
  await press(renderer, 'Back');
  expect(progress(renderer).now).toBe(1);
  expect(button(renderer, 'Get Started')).toBeDefined();
});

test.each([0, 1, 2])('Skip completes once from step index %s', async step => {
  const onComplete = jest.fn();
  const renderer = await render(<OnboardingScreen onComplete={onComplete} />);
  if (step > 0) {
    await press(renderer, 'Get Started');
  }
  if (step > 1) {
    await press(renderer, 'Continue');
  }
  await act(() => {
    button(renderer, 'Skip onboarding').props.onPress();
    button(renderer, 'Skip onboarding').props.onPress();
  });
  expect(onComplete).toHaveBeenCalledTimes(1);
});

test('the final action completes once even if pressed repeatedly or followed by Skip', async () => {
  const onComplete = jest.fn();
  const renderer = await render(<OnboardingScreen onComplete={onComplete} />);
  await press(renderer, 'Get Started');
  await press(renderer, 'Continue');
  await act(() => {
    button(renderer, 'Create My First Plan').props.onPress();
    button(renderer, 'Create My First Plan').props.onPress();
    button(renderer, 'Skip onboarding').props.onPress();
  });
  expect(onComplete).toHaveBeenCalledTimes(1);
});

test('two presses of the same Next control before rendering do not skip a step', async () => {
  const renderer = await render(<OnboardingScreen onComplete={jest.fn()} />);
  const next = button(renderer, 'Get Started');
  await act(() => {
    next.props.onPress();
    next.props.onPress();
  });
  expect(progress(renderer).now).toBe(2);
});

test('hardware Back steps backward and preserves default behavior on Welcome', async () => {
  let hardwareBack: Parameters<typeof BackHandler.addEventListener>[1] | undefined;
  const event = { type: 'hardwareBackPress', timeStamp: 0 };
  const remove = jest.fn();
  jest
    .spyOn(BackHandler, 'addEventListener')
    .mockImplementation((_event, handler) => {
      hardwareBack = handler;
      return { remove };
    });
  const renderer = await render(<OnboardingScreen onComplete={jest.fn()} />);
  expect(hardwareBack?.(event)).toBe(false);
  await press(renderer, 'Get Started');
  await press(renderer, 'Continue');
  await act(() => {
    expect(hardwareBack?.(event)).toBe(true);
  });
  expect(progress(renderer).now).toBe(2);
  await act(() => {
    expect(hardwareBack?.(event)).toBe(true);
  });
  expect(progress(renderer).now).toBe(1);
  expect(hardwareBack?.(event)).toBe(false);
  expect(remove).toHaveBeenCalled();
});

test('the first-plan placeholder offers exploration without presenting a save action', async () => {
  const onExplore = jest.fn();
  const renderer = await render(
    <CreateFirstPlanScreen onExplore={onExplore} />,
  );
  expect(
    renderer.root.findAll(
      node =>
        node.props.accessibilityRole === 'header' &&
        node.props.children === 'Create your first plan',
    ).length,
  ).toBeGreaterThan(0);
  await press(renderer, 'Explore HabitFlow');
  expect(onExplore).toHaveBeenCalledTimes(1);
  expect(
    renderer.root.findAll(node => node.props.accessibilityLabel === 'Save'),
  ).toHaveLength(0);
});
