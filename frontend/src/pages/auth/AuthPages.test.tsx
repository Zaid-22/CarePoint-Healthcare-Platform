// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import api from '../../api/client';
import auth from '../../store/slices/authSlice';
import LoginPage from './LoginPage';
import RegisterPage from './RegisterPage';
import ForgotPasswordPage from './ForgotPasswordPage';
import ResetPasswordPage from './ResetPasswordPage';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function renderAccountPage(page: React.ReactNode, path = '/') {
  const store = configureStore({ reducer: { auth } });
  render(<Provider store={store}><MemoryRouter initialEntries={[path]}>{page}</MemoryRouter></Provider>);
}

it.each([LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage])(
  'shows the shared CarePoint logo and an accessible email field on %s',
  Page => {
    renderAccountPage(<Page />);
    const brand = screen.getByRole('link', { name: 'CarePoint home' });
    expect(brand.getAttribute('href')).toBe('/');
    expect(brand.querySelector('img')?.getAttribute('src')).toBe('/favicon.svg');
    expect(screen.getByLabelText('Email address').getAttribute('autocomplete')).toBe('email');
  },
);

it('preselects doctor registration and removes the practice fields for patients', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({ data: { data: [{ id: 'cardio', name: 'Cardiology' }] } });
  renderAccountPage(<RegisterPage />, '/register?role=Doctor');
  expect(screen.getByRole('radio', { name: 'Doctor', checked: true })).toBeDefined();
  const specialty = await screen.findByRole('button', { name: 'Cardiology' });
  fireEvent.click(specialty);
  expect(specialty.getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(screen.getByRole('radio', { name: 'Patient' }));
  expect(screen.queryByLabelText('License number')).toBeNull();
  expect(screen.queryByText('Cardiology')).toBeNull();
});

it('reveals only the requested password field', () => {
  renderAccountPage(<RegisterPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
  expect(screen.getByLabelText('Password').getAttribute('type')).toBe('text');
  expect(screen.getByLabelText('Confirm password').getAttribute('type')).toBe('password');
});
