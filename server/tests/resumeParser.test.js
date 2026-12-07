import test from 'node:test';
import assert from 'node:assert/strict';
import { parseResumeBuffer } from '../services/resumeParser.js';

test('parseResumeBuffer rejects unsupported extension', async () => {
  await assert.rejects(
    () => parseResumeBuffer(Buffer.from('plain text'), 'resume.txt', 'text/plain'),
    /Unsupported file format/
  );
});

test('parseResumeBuffer rejects spoofed PDF header', async () => {
  await assert.rejects(
    () => parseResumeBuffer(Buffer.from('NOT_A_PDF'), 'fake.pdf', 'application/pdf'),
    /Invalid PDF file header/
  );
});

test('parseResumeBuffer rejects spoofed DOCX header', async () => {
  await assert.rejects(
    () =>
      parseResumeBuffer(
        Buffer.from('NOT_A_ZIP'),
        'fake.docx',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ),
    /Invalid DOCX file header/
  );
});
