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

describe('Phase 6: MJClass True Privacy & Admin-Only Role Enforcement', () => {
  const app = createBackendApp();
  const realBookPath = path.resolve(process.cwd(), 'mjclass-app/bookContent.json');
  const hasRealBook = fs.existsSync(realBookPath);
  let tempFixturePath: string | null = null;
  let prevEnvPath: string | undefined;

  beforeAll(() => {
    prevEnvPath = process.env.MJCLASS_BOOK_JSON_PATH;
    if (!hasRealBook) {
      tempFixturePath = path.join(os.tmpdir(), `mjclass-ci-fixture-${Date.now()}.json`);
      fs.writeFileSync(
        tempFixturePath,
        JSON.stringify({
          chapters: [
            {
              chapterNumber: 1,
              volume: 'class1',
              titleTamil: 'Test Chapter 1',
              titleEnglish: 'Test Chapter 1',
              startPageIndex: 0,
            },
          ],
          pages: [
            {
              id: 'p1',
              pageNumber: 1,
              volume: 'class1',
              sectionTag: 'Test',
              titleTamil: 'Test Page',
              kind: 'theory',
              htmlContent: '<p>Test</p>',
            },
          ],
        })
      );
      process.env.MJCLASS_BOOK_JSON_PATH = tempFixturePath;
    }
  });

  afterAll(() => {
    if (prevEnvPath === undefined) {
      delete process.env.MJCLASS_BOOK_JSON_PATH;
    } else {
      process.env.MJCLASS_BOOK_JSON_PATH = prevEnvPath;
    }
    if (tempFixturePath && fs.existsSync(tempFixturePath)) {
      fs.unlinkSync(tempFixturePath);
    }
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not ship a public static /frontend/public/mjclass bundle', () => {
    const publicMjclassDir = path.resolve(process.cwd(), 'frontend/public/mjclass');
    expect(fs.existsSync(publicMjclassDir)).toBe(false);
  });

  it('rejects unauthenticated and invalid-token requests to GET /api/mjclass/book with 401', async () => {
    const unauthRes = await request(app).get('/api/mjclass/book');
    expect(unauthRes.status).toBe(401);
    expect(unauthRes.body.success).toBe(false);

    const badTokenRes = await request(app)
      .get('/api/mjclass/book')
      .set('Authorization', 'Bearer tampered.token.signature');
    expect(badTokenRes.status).toBe(401);
    expect(badTokenRes.body.success).toBe(false);
  });

  it('rejects authenticated non-admin users (contributor & user) with 403 Forbidden', async () => {
    const ts = Date.now();
    const contributorUsername = `mj_contrib_${ts}`;
    const userUsername = `mj_viewer_${ts}`;
    const pw = 'TestPass@123';

    const cCreate = await request(app).post('/api/users').send({
      name: 'MJ Contributor',
      username: contributorUsername,
      password: pw,
      role: 'contributor',
    });
    const uCreate = await request(app).post('/api/users').send({
      name: 'MJ Viewer',
      username: userUsername,
      password: pw,
      role: 'user',
    });

    const cLogin = await request(app)
      .post('/api/users/login')
      .send({ identifier: contributorUsername, password: pw });
    expect(cLogin.status).toBe(200);
    expect(typeof cLogin.body.token).toBe('string');

    const cBookRes = await request(app)
      .get('/api/mjclass/book')
      .set('Authorization', `Bearer ${cLogin.body.token}`);
    expect(cBookRes.status).toBe(403);
    expect(cBookRes.body.success).toBe(false);

    const uLogin = await request(app)
      .post('/api/users/login')
      .send({ identifier: userUsername, password: pw });
    expect(uLogin.status).toBe(200);
    expect(typeof uLogin.body.token).toBe('string');

    const uBookRes = await request(app)
      .get('/api/mjclass/book')
      .set('Authorization', `Bearer ${uLogin.body.token}`);
    expect(uBookRes.status).toBe(403);
    expect(uBookRes.body.success).toBe(false);

    await request(app).delete(`/api/users/${cCreate.body.data.id}`);
    await request(app).delete(`/api/users/${uCreate.body.data.id}`);
  });

  it('allows authenticated admin login to fetch book chapters and pages from GET /api/mjclass/book', async () => {
    const loginRes = await request(app)
      .post('/api/users/login')
      .send({ identifier: 'admin', password: 'admin123' });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.role).toBe('admin');
    expect(typeof loginRes.body.token).toBe('string');

    const bookRes = await request(app)
      .get('/api/mjclass/book')
      .set('Authorization', `Bearer ${loginRes.body.token}`);

    expect(bookRes.status).toBe(200);
    expect(bookRes.body.success).toBe(true);
    if (hasRealBook) {
      expect(bookRes.body.data.chapters).toHaveLength(14);
      expect(bookRes.body.data.pages).toHaveLength(36);
    } else {
      expect(bookRes.body.data.chapters.length).toBeGreaterThan(0);
      expect(bookRes.body.data.pages.length).toBeGreaterThan(0);
    }
  });

  it('shows MJClass tab in BottomNav exclusively for admin role and hides it for user & contributor', () => {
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
    expect(screen.getByText('MJClass')).toBeInTheDocument();
    expect(screen.getByText('Analytics')).toBeInTheDocument();
  });
});
