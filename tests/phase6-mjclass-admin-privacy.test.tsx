import React from 'react';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { describe, it, expect, vi, beforeEach, beforeAll, afterAll } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import request from 'supertest';
import { createBackendApp } from '../backend/src/app.js';
import { BottomNav } from '../frontend/src/components/BottomNav';
import * as AppContextModule from '../frontend/src/context/AppContext';

describe('Phase 6: AVR Storybook True Privacy & Admin-Only Role Enforcement', () => {
  const app = createBackendApp();
  let tempBookDir: string | null = null;
  let prevLocalDir: string | undefined;

  beforeAll(() => {
    prevLocalDir = process.env.AVR_BOOK_LOCAL_DIR;
    tempBookDir = fs.mkdtempSync(path.join(os.tmpdir(), 'avr-storybook-ci-'));
    fs.mkdirSync(path.join(tempBookDir, 'classes'), { recursive: true });
    fs.mkdirSync(path.join(tempBookDir, 'images'), { recursive: true });

    fs.writeFileSync(
      path.join(tempBookDir, 'manifest.json'),
      JSON.stringify({
        title: 'Test AVR Storybook',
        subtitle: 'Class 1 Test',
        kicker: 'Test Gurukulam',
        coverImage: 'test.jpg',
        guruAvatar: 'test.jpg',
        backCover: {
          kicker: 'End',
          title: 'Back Cover',
        },
        characters: {
          guru: {
            id: 'guru',
            name: 'Guru',
            role: 'Teacher',
            avatar: 'test.jpg',
            bubbleBg: '#fff',
            bubbleBorder: '#000',
            nameColor: '#000',
          },
        },
        characterOrder: ['guru'],
        classOrder: ['class1'],
        plannedTotalClasses: 15,
      })
    );

    fs.writeFileSync(
      path.join(tempBookDir, 'classes', 'class1.json'),
      JSON.stringify({
        classNumber: 1,
        title: 'Class 1',
        subtitle: 'Intro',
        pages: [
          {
            id: 'p1',
            pageNumber: 1,
            tag: 'வகுப்பு 1',
            title: 'Test Page',
            narrative: ['Test line'],
          },
        ],
      })
    );

    // Minimal fake JPEG header bytes
    fs.writeFileSync(path.join(tempBookDir, 'images', 'test.jpg'), Buffer.from([0xff, 0xd8, 0xff, 0xd9]));
    process.env.AVR_BOOK_LOCAL_DIR = tempBookDir;
  });

  afterAll(() => {
    if (prevLocalDir === undefined) {
      delete process.env.AVR_BOOK_LOCAL_DIR;
    } else {
      process.env.AVR_BOOK_LOCAL_DIR = prevLocalDir;
    }
    if (tempBookDir && fs.existsSync(tempBookDir)) {
      fs.rmSync(tempBookDir, { recursive: true, force: true });
    }
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not ship public static /frontend/public/mjclass or /frontend/public/storybook bundles', () => {
    expect(fs.existsSync(path.resolve(process.cwd(), 'frontend/public/mjclass'))).toBe(false);
    expect(fs.existsSync(path.resolve(process.cwd(), 'frontend/public/storybook'))).toBe(false);
  });

  it('disconnects legacy /api/mjclass/book route', async () => {
    const loginRes = await request(app)
      .post('/api/users/login')
      .send({ identifier: 'admin', password: 'admin123' });
    const legacyRes = await request(app)
      .get('/api/mjclass/book')
      .set('Authorization', `Bearer ${loginRes.body.token}`);
    expect(legacyRes.status).toBe(404);
  });

  it('rejects unauthenticated and invalid-token requests to /api/storybook/book and /api/storybook/asset/:filename with 401', async () => {
    const unauthBook = await request(app).get('/api/storybook/book');
    expect(unauthBook.status).toBe(401);
    expect(unauthBook.body.success).toBe(false);

    const unauthAsset = await request(app).get('/api/storybook/asset/test.jpg');
    expect(unauthAsset.status).toBe(401);
    expect(unauthAsset.body.success).toBe(false);

    const badTokenBook = await request(app)
      .get('/api/storybook/book')
      .set('Authorization', 'Bearer tampered.token.signature');
    expect(badTokenBook.status).toBe(401);
    expect(badTokenBook.body.success).toBe(false);
  });

  it('rejects authenticated non-admin users (contributor & user) with 403 Forbidden', async () => {
    const ts = Date.now();
    const contributorUsername = `avr_contrib_${ts}`;
    const userUsername = `avr_viewer_${ts}`;
    const pw = 'TestPass@123';

    const cCreate = await request(app).post('/api/users').send({
      name: 'AVR Contributor',
      username: contributorUsername,
      password: pw,
      role: 'contributor',
    });
    const uCreate = await request(app).post('/api/users').send({
      name: 'AVR Viewer',
      username: userUsername,
      password: pw,
      role: 'user',
    });

    const cLogin = await request(app)
      .post('/api/users/login')
      .send({ identifier: contributorUsername, password: pw });
    expect(cLogin.status).toBe(200);

    const cBookRes = await request(app)
      .get('/api/storybook/book')
      .set('Authorization', `Bearer ${cLogin.body.token}`);
    expect(cBookRes.status).toBe(403);

    const cAssetRes = await request(app)
      .get('/api/storybook/asset/test.jpg')
      .set('Authorization', `Bearer ${cLogin.body.token}`);
    expect(cAssetRes.status).toBe(403);

    const uLogin = await request(app)
      .post('/api/users/login')
      .send({ identifier: userUsername, password: pw });
    expect(uLogin.status).toBe(200);

    const uBookRes = await request(app)
      .get('/api/storybook/book')
      .set('Authorization', `Bearer ${uLogin.body.token}`);
    expect(uBookRes.status).toBe(403);

    await request(app).delete(`/api/users/${cCreate.body.data.id}`);
    await request(app).delete(`/api/users/${uCreate.body.data.id}`);
  });

  it('allows authenticated admin login to fetch manifest, classes, and protected assets from /api/storybook/*', async () => {
    const loginRes = await request(app)
      .post('/api/users/login')
      .send({ identifier: 'admin', password: 'admin123' });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.role).toBe('admin');
    expect(typeof loginRes.body.token).toBe('string');

    const bookRes = await request(app)
      .get('/api/storybook/book')
      .set('Authorization', `Bearer ${loginRes.body.token}`);

    expect(bookRes.status).toBe(200);
    expect(bookRes.body.success).toBe(true);
    expect(bookRes.body.data.manifest.plannedTotalClasses).toBe(15);
    expect(bookRes.body.data.classes.length).toBeGreaterThan(0);

    const assetRes = await request(app)
      .get('/api/storybook/asset/test.jpg')
      .set('Authorization', `Bearer ${loginRes.body.token}`);
    expect(assetRes.status).toBe(200);
    expect(assetRes.headers['content-type']).toContain('image/jpeg');

    const badAssetRes = await request(app)
      .get('/api/storybook/asset/..%2Fsecret.json')
      .set('Authorization', `Bearer ${loginRes.body.token}`);
    expect(badAssetRes.status).toBe(400);
  });

  it('shows AVR Book tab in BottomNav exclusively for admin role and hides AVR Book & MJClass for user & contributor', () => {
    const spy = vi.spyOn(AppContextModule, 'useApp');

    spy.mockReturnValue({
      activeTab: 'temples',
      setActiveTab: vi.fn(),
      submissions: [],
      currentUser: { role: 'user' },
      openAddModal: vi.fn(),
      naamaVilakkamEnabled: true,
    } as any);
    const { rerender } = render(<BottomNav />);
    expect(screen.queryByText('AVR Book')).not.toBeInTheDocument();
    expect(screen.queryByText('MJClass')).not.toBeInTheDocument();
    expect(screen.getByText('Temples')).toBeInTheDocument();

    spy.mockReturnValue({
      activeTab: 'temples',
      setActiveTab: vi.fn(),
      submissions: [],
      currentUser: { role: 'contributor' },
      openAddModal: vi.fn(),
      naamaVilakkamEnabled: true,
    } as any);
    rerender(<BottomNav />);
    expect(screen.queryByText('AVR Book')).not.toBeInTheDocument();
    expect(screen.queryByText('MJClass')).not.toBeInTheDocument();
    expect(screen.getByText('Review')).toBeInTheDocument();

    spy.mockReturnValue({
      activeTab: 'temples',
      setActiveTab: vi.fn(),
      submissions: [],
      currentUser: { role: 'admin' },
      openAddModal: vi.fn(),
      naamaVilakkamEnabled: true,
    } as any);
    rerender(<BottomNav />);
    expect(screen.getByText('AVR Book')).toBeInTheDocument();
    expect(screen.queryByText('MJClass')).not.toBeInTheDocument();
    expect(screen.getByText('Analytics')).toBeInTheDocument();
  });
});
