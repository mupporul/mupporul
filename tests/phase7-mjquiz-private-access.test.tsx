import React from 'react';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { describe, it, expect, vi, beforeEach, beforeAll, afterAll } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import request from 'supertest';
import { createBackendApp } from '../backend/src/app.js';
import { QuizTab } from '../frontend/src/components/QuizTab';
import { ClassWorkspace } from '../frontend/src/components/mjquiz/ClassWorkspace';
import * as AppContextModule from '../frontend/src/context/AppContext';

describe('Phase 7: MJQuiz Private Backend Delivery & No Public External URL', () => {
  const app = createBackendApp();
  const realDataDir = path.resolve(process.cwd(), 'mjquiz-app/backend/data');
  const hasRealData = fs.existsSync(path.join(realDataDir, 'questions.txt'));
  let tempDataDir: string | null = null;
  let prevEnvDir: string | undefined;

  beforeAll(() => {
    prevEnvDir = process.env.MJQUIZ_DATA_DIR;
    if (!hasRealData) {
      tempDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mjquiz-ci-fixture-'));
      fs.writeFileSync(
        path.join(tempDataDir, 'courses.txt'),
        '[COURSE]\nCLASS: 1\nTITLE: Test Class 1\nSUBTITLE: Test Subtitle\n'
      );
      fs.writeFileSync(
        path.join(tempDataDir, 'questions.txt'),
        '[QUESTION]\nID: ch1_q1\nCLASS: 1\nGROUP: ch1\nGROUP_LABEL: Chapter 1\nCHAPTER: 1\nQ: Sample Question?\nஅ) Option A\nஆ) Option B\n'
      );
      fs.writeFileSync(path.join(tempDataDir, 'answers.txt'), 'ch1_q1 = அ\n');
      fs.writeFileSync(
        path.join(tempDataDir, 'planet-puzzles.txt'),
        '[PUZZLE]\nID: p1\nCLASS: 1\nTITLE: Sample Puzzle\nSUBTITLE: Hint\nCHAPTER: 5\nPLANETS: suri\nMEANING: Sun\n'
      );
      process.env.MJQUIZ_DATA_DIR = tempDataDir;
    }
  });

  afterAll(() => {
    if (prevEnvDir === undefined) {
      delete process.env.MJQUIZ_DATA_DIR;
    } else {
      process.env.MJQUIZ_DATA_DIR = prevEnvDir;
    }
    if (tempDataDir && fs.existsSync(tempDataDir)) {
      fs.rmSync(tempDataDir, { recursive: true, force: true });
    }
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not ship a public static /frontend/public/mjquiz bundle', () => {
    const publicMjquizDir = path.resolve(process.cwd(), 'frontend/public/mjquiz');
    expect(fs.existsSync(publicMjquizDir)).toBe(false);
  });

  it('rejects unauthenticated and invalid-token requests to GET /api/mjquiz/sources with 401', async () => {
    const unauthRes = await request(app).get('/api/mjquiz/sources');
    expect(unauthRes.status).toBe(401);
    expect(unauthRes.body.success).toBe(false);

    const badTokenRes = await request(app)
      .get('/api/mjquiz/sources')
      .set('Authorization', 'Bearer tampered.token.signature');
    expect(badTokenRes.status).toBe(401);
    expect(badTokenRes.body.success).toBe(false);
  });

  it('allows signed-in Mupporul users and admins to load MJQuiz sources from GET /api/mjquiz/sources', async () => {
    const ts = Date.now();
    const viewerUsername = `mjquiz_viewer_${ts}`;
    const pw = 'ViewerPass@123';

    const createRes = await request(app).post('/api/users').send({
      name: 'Quiz Viewer',
      username: viewerUsername,
      password: pw,
      role: 'user',
    });
    expect(createRes.status).toBe(201);

    const userLogin = await request(app)
      .post('/api/users/login')
      .send({ identifier: viewerUsername, password: pw });
    expect(userLogin.status).toBe(200);
    expect(typeof userLogin.body.token).toBe('string');

    const userQuizRes = await request(app)
      .get('/api/mjquiz/sources')
      .set('Authorization', `Bearer ${userLogin.body.token}`);
    expect(userQuizRes.status).toBe(200);
    expect(userQuizRes.body.success).toBe(true);
    expect(userQuizRes.body.data.questionsText.length).toBeGreaterThan(20);
    expect(userQuizRes.body.data.answersText.length).toBeGreaterThan(5);
    expect(userQuizRes.body.data.puzzlesText.length).toBeGreaterThan(10);

    const adminLogin = await request(app)
      .post('/api/users/login')
      .send({ identifier: 'admin', password: 'admin123' });
    expect(adminLogin.status).toBe(200);

    const adminQuizRes = await request(app)
      .get('/api/mjquiz/sources')
      .set('Authorization', `Bearer ${adminLogin.body.token}`);
    expect(adminQuizRes.status).toBe(200);
    expect(adminQuizRes.body.success).toBe(true);

    await request(app).delete(`/api/users/${createRes.body.data.id}`);
  });

  it('renders native MJQuiz workspace without external iframe or github.io/mjquiz URLs', () => {
    const spy = vi.spyOn(AppContextModule, 'useApp');
    spy.mockReturnValue({
      temples: [],
      setActiveTab: vi.fn(),
      openDetailModal: vi.fn(),
      deities: [],
      preferredQuizSource: 'mjquiz',
      setPreferredQuizSource: vi.fn(),
      currentUser: { id: 'user-admin', username: 'admin', role: 'admin' },
      hasSessionToken: false,
      verifySessionPassword: vi.fn(),
    } as any);

    const { container } = render(<QuizTab />);
    expect(container.querySelector('iframe')).toBeNull();
    expect(container.innerHTML).not.toContain('mupporul.github.io/mjquiz');
    expect(screen.getByText('Unlock MJQuiz')).toBeInTheDocument();
  });

  it('uses an in-app AVR Book button inside ClassWorkspace instead of external links or MJClass', () => {
    const onOpenBook = vi.fn();
    const { container } = render(
      <ClassWorkspace
        course={{
          classNum: 1,
          title: 'வகுப்பு 1',
          subtitle: 'அடிப்படை',
          chapters: [],
        }}
        chapters={[
          {
            ch: 1,
            group: 'ch1',
            title: 'அத்தியாயம் 1',
            count: 2,
          },
        ]}
        classQuestions={[]}
        examQuestions={[]}
        classPuzzles={[]}
        chapterProgress={{}}
        examMode={false}
        canAccessBook={true}
        onToggleExamMode={vi.fn()}
        onBackHome={vi.fn()}
        onStartMcq={vi.fn()}
        onStartPlanetGame={vi.fn()}
        onOpenBook={onOpenBook}
      />
    );

    expect(container.innerHTML).not.toContain('mupporul.github.io/mjquiz');
    expect(container.innerHTML).not.toContain('MJClass');
    const btn = screen.getByRole('button', { name: /AVR Book/i });
    fireEvent.click(btn);
    expect(onOpenBook).toHaveBeenCalledTimes(1);
  });
});
