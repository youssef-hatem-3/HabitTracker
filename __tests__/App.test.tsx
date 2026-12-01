/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import type { ReactTestRenderer as Renderer } from 'react-test-renderer';
import { AccessibilityInfo } from 'react-native';
import App from '../App';

beforeEach(() => {
  jest.useFakeTimers();
  jest
    .spyOn(AccessibilityInfo, 'announceForAccessibility')
    .mockImplementation(() => {});
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

async function press(renderer: Renderer, label: string) {
  await ReactTestRenderer.act(() => {
    const control = renderer.root.findAll(
      node =>
        node.props.accessibilityLabel === label &&
        typeof node.props.onPress === 'function',
    )[0];
    if (!control) {
      throw new Error(`Missing control: ${label}`);
    }
    control.props.onPress();
  });
  await ReactTestRenderer.act(() => {
    jest.runOnlyPendingTimers();
  });
}

test.each(['skip', 'finish'])(
  '%s exits onboarding through the first-plan placeholder and opens Today',
  async action => {
    let renderer!: Renderer;
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<App />);
    });
    try {
      expect(
        renderer.root.findAll(
          node => node.props.accessibilityLabel === 'Onboarding progress',
        ).length,
      ).toBeGreaterThan(0);
      if (action === 'finish') {
        await press(renderer, 'Get Started');
        await press(renderer, 'Continue');
        await press(renderer, 'Create My First Plan');
      } else {
        await press(renderer, 'Skip onboarding');
      }
      expect(
        renderer.root.findAll(
          node => node.props.accessibilityLabel === 'Onboarding progress',
        ),
      ).toHaveLength(0);
      await press(renderer, 'Explore HabitFlow');
      expect(
        renderer.root.findAll(
          node => node.props.accessibilityLabel === 'Open Monthly Plan',
        ).length,
      ).toBeGreaterThan(0);
      expect(
        renderer.root.findAll(
          node => node.props.accessibilityLabel === 'Explore HabitFlow',
        ),
      ).toHaveLength(0);
    } finally {
      await ReactTestRenderer.act(() => {
        renderer.unmount();
      });
    }

    // A fresh app mount starts Welcome again; completion is session-only.
    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<App />);
    });
    try {
      expect(
        renderer.root.findAll(
          node => node.props.accessibilityLabel === 'Onboarding progress',
        )[0].props.accessibilityValue.now,
      ).toBe(1);
    } finally {
      await ReactTestRenderer.act(() => {
        renderer.unmount();
      });
    }
  },
);
