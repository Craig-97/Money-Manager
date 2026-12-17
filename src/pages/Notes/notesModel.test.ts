import { describe, expect, it } from 'vitest';
import { charactersLeft, fitNote, fitsNoteLimit, Note, toNotes } from '~/lib/notes';
import { findNotes, noteMeta } from './notesModel';
import { TODAY } from '~/test/dates';

const at = (iso: string) => Date.parse(iso);

const notes: Note[] = [
  {
    id: 'a',
    body: 'Pay the plumber',
    color: 'BLUE',
    created: at('2024-12-09T10:00:00'),
    updated: at('2024-12-09T18:00:00'),
    date: null,
    remind: [],
    repeat: 'NONE',
    paymentId: null
  },
  {
    id: 'b',
    body: 'Cancel the gym',
    color: 'GREEN',
    created: at('2024-12-09T12:00:00'),
    updated: at('2024-12-09T12:00:00'),
    date: null,
    remind: [],
    repeat: 'NONE',
    paymentId: null
  },
  {
    id: 'c',
    body: 'Plumber quote £120',
    color: 'ROSE',
    created: at('2024-12-09T08:00:00'),
    updated: at('2024-12-09T09:00:00'),
    date: null,
    remind: [],
    repeat: 'NONE',
    paymentId: null
  }
];

const ids = (list: Note[]) => list.map(note => note.id);

describe('findNotes', () => {
  it('sorts by when notes were made or changed', () => {
    expect(ids(findNotes(notes, { query: '', sort: 'newest', today: TODAY }))).toEqual([
      'b',
      'a',
      'c'
    ]);
    expect(ids(findNotes(notes, { query: '', sort: 'oldest', today: TODAY }))).toEqual([
      'c',
      'a',
      'b'
    ]);
    expect(ids(findNotes(notes, { query: '', sort: 'updated', today: TODAY }))).toEqual([
      'a',
      'b',
      'c'
    ]);
    expect(ids(findNotes(notes, { query: '', sort: 'updatedOldest', today: TODAY }))).toEqual([
      'c',
      'b',
      'a'
    ]);
  });

  it('matches the search text anywhere, ignoring case', () => {
    expect(ids(findNotes(notes, { query: '  PLUMBER ', sort: 'newest', today: TODAY }))).toEqual([
      'a',
      'c'
    ]);
    expect(findNotes(notes, { query: 'rent', sort: 'newest', today: TODAY })).toEqual([]);
  });
});

describe('note text', () => {
  it('dates a note and says when it has been edited', () => {
    expect(noteMeta(notes[0])).toBe('9 Dec 2024 · Edited');
    expect(noteMeta(notes[1])).toBe('9 Dec 2024');
  });

  it('counts the characters left, warning near the limit', () => {
    expect(charactersLeft('')).toEqual({
      left: 200,
      label: '200 characters remaining',
      low: false
    });
    expect(charactersLeft('x'.repeat(199))).toEqual({
      left: 1,
      label: '1 character remaining',
      low: true
    });
  });

  it('says how far over the limit an older, longer note is', () => {
    expect(charactersLeft('x'.repeat(250))).toEqual({
      left: -50,
      label: '50 characters over the limit',
      low: true
    });
  });

  it('keeps new text to the limit, but lets a longer note be cut down', () => {
    const long = 'x'.repeat(250);
    expect(fitNote('y'.repeat(300), '')).toHaveLength(200);
    expect(fitNote('y'.repeat(200), 'y'.repeat(199))).toHaveLength(200);
    // Already over: nothing more goes in, but deleting works
    expect(fitNote(`${long}!`, long)).toBe(long);
    expect(fitNote(long.slice(1), long)).toHaveLength(249);
  });

  it('allows saving a longer note only as it was', () => {
    const long = 'x'.repeat(250);
    expect(fitsNoteLimit('x'.repeat(200))).toBe(true);
    expect(fitsNoteLimit('x'.repeat(201))).toBe(false);
    expect(fitsNoteLimit(long, { saved: long })).toBe(true);
    expect(fitsNoteLimit(long.slice(1), { saved: long })).toBe(false);
    // Spaces round the text don't count as a change
    expect(fitsNoteLimit(long, { saved: `${long}\n` })).toBe(true);
  });
});

describe('toNotes', () => {
  it('reads ISO timestamps from the API', () => {
    const [note] = toNotes([
      {
        __typename: 'Note',
        id: 'n',
        body: 'Hi',
        color: 'AMBER',
        createdAt: '2024-12-09T10:00:00.000Z',
        updatedAt: '2024-12-09T10:00:00.000Z',
        date: null,
        remind: [],
        repeat: 'NONE',
        payment: null
      }
    ]);
    expect(note.created).toBe(Date.parse('2024-12-09T10:00:00.000Z'));
    expect(note.updated).toBe(Date.parse('2024-12-09T10:00:00.000Z'));
  });
});
