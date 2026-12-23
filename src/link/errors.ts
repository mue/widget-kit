const MESSAGES = {
  empty: 'There is no setup in this link. Copy the whole link and try again.',
  'not-a-link': 'This isn’t a Mue share link. Copy the whole link and try again.',
  'too-long': 'This link is too long to be a Mue share link.',
  'too-big': 'This setup is too big for a link. Leave out some widgets or content.',
  newer: 'This link was made with a newer version of Mue. Update Mue and try again.',
  broken: 'This link is damaged or incomplete. Copy the whole link and try again.',
};

export type ShareErrorCode = keyof typeof MESSAGES;

export class ShareError extends Error {
  readonly code: ShareErrorCode;

  constructor(code: ShareErrorCode) {
    super(MESSAGES[code]);
    this.name = 'ShareError';
    this.code = code;
  }
}
