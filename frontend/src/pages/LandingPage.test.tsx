// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it } from 'vitest';
import LandingPage from './LandingPage';

afterEach(cleanup);

function renderLandingPage() {
  render(<MemoryRouter><LandingPage /></MemoryRouter>);
}

it('offers patient registration as the main action and a separate doctor registration path', () => {
  renderLandingPage();
  const main = within(screen.getByRole('main'));
  expect(main.queryByRole('textbox')).toBeNull();
  expect(main.queryByRole('searchbox')).toBeNull();
  const actions = main.getAllByRole('link', { name: 'Get started' });
  for (const action of actions) expect(action.getAttribute('href')).toBe('/register?role=Patient');
  expect(main.getByRole('link', { name: 'Join as a doctor' }).getAttribute('href')).toBe('/register?role=Doctor');
});

it('returns focus to the menu toggle when the menu is dismissed with Escape', () => {
  renderLandingPage();
  const toggle = screen.getByRole('button', { name: 'Open menu' });
  fireEvent.click(toggle);
  const link = within(screen.getByRole('navigation', { name: 'Main' })).getByText('Features');
  link.focus();
  fireEvent.keyDown(link, { key: 'Escape' });
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
  expect(document.activeElement).toBe(toggle);
});

it('shows the instructions for the selected walkthrough step', () => {
  renderLandingPage();
  const booking = screen.getByRole('button', { name: /Book a clinic visit/ });
  fireEvent.click(booking);
  expect(booking.getAttribute('aria-expanded')).toBe('true');
  expect(screen.getByText(/Compare consultation fees/).hidden).toBe(false);
  expect(screen.getByText(/Select Patient when/).hidden).toBe(true);
});
