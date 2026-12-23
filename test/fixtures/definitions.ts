import type { Definitions, WidgetDefinition } from '../../src/setup';

const font = { family: '', weight: '', style: '' };

const widget = (
  defaults: WidgetDefinition['defaults'],
  sharing: WidgetDefinition['sharing'],
  rest: Partial<WidgetDefinition> = {},
): WidgetDefinition => {
  return {
    defaults: { enabled: false, zoom: 100, ...defaults },
    sharing: { zoom: 'look', ...sharing },
    ...rest,
  };
};

export const definitions: Definitions = {
  look: {
    theme: 'auto',
    widgetStyle: 'new',
    textShadow: 'new',
    animations: true,
    widgetFont: { family: '', weight: '400', style: 'normal' },
    background: {
      enabled: true,
      type: 'photo_pack',
      colour: 'rgb(0,0,0)',
      blur: 0,
      brightness: 90,
      filter: 'none',
      filterAmount: 0,
      transition: true,
      photoInformation: true,
    },
  },
  controls: { photo: ['bottom-left', 16, 16] },
  widgets: {
    search: widget({ voice: false, focus: false }, { voice: 'look', focus: 'look' }),
    greeting: widget(
      {
        name: '',
        defaultMessage: true,
        events: true,
        customEvents: [{ id: '', name: 'Merry Christmas', month: 12, date: 25 }],
        birthday: { enabled: false, date: '', showAge: false },
        font,
        colour: '',
      },
      {
        name: 'private',
        defaultMessage: 'look',
        events: 'look',
        customEvents: 'private',
        birthday: 'private',
        font: 'look',
        colour: 'look',
      },
    ),
    time: widget(
      {
        name: '',
        type: 'digital',
        format: 'twentyfourhour',
        timezone: 'auto',
        seconds: false,
        zeroPadded: true,
        analogue: { hourHand: true, minuteHand: true, round: false },
        cities: [{ id: 'london', zone: 'Europe/London', name: '' }],
        worldLayout: 'list',
        font,
        colour: '',
      },
      {
        name: 'content',
        type: 'look',
        format: 'look',
        timezone: 'private',
        seconds: 'look',
        zeroPadded: 'look',
        analogue: 'look',
        cities: 'content',
        worldLayout: 'look',
        font: 'look',
        colour: 'look',
      },
      {
        choices: {
          type: ['digital', 'analogue', 'percentageComplete', 'verticalClock', 'world'],
          format: ['twentyfourhour', 'twelvehour'],
          worldLayout: ['list', 'row'],
        },
      },
    ),
    date: widget(
      { type: 'long', shortFormat: 'DMY', dayOfWeek: false, weekNumber: false },
      { type: 'look', shortFormat: 'look', dayOfWeek: 'look', weekNumber: 'look' },
    ),
    quicklinks: widget(
      {
        show: 'page',
        links: [],
        groups: [],
        style: 'icon',
        tooltip: true,
        grouping: { enabled: false, showHeaders: true },
        bookmarkSync: { enabled: false, folderId: null },
      },
      {
        show: 'look',
        links: 'content',
        groups: 'content',
        style: 'look',
        tooltip: 'look',
        grouping: 'look',
        bookmarkSync: 'private',
      },
      {
        lists: {
          links: { name: '', url: '', icon: '', iconType: '', groupId: '' },
          groups: { id: '', name: '' },
        },
      },
    ),
    quote: widget(
      {
        type: 'quote_pack',
        frequency: 'refresh',
        custom: [],
        authorImage: true,
        authorLink: true,
        font,
        colour: '',
      },
      {
        type: 'look',
        frequency: 'look',
        custom: 'content',
        authorImage: 'look',
        authorLink: 'look',
        font: 'look',
        colour: 'look',
      },
      { lists: { custom: { quote: '', author: '' } } },
    ),
    message: widget({ messages: [] }, { messages: 'content' }, { lists: { messages: '' } }),
    weather: widget(
      {
        type: 'standard',
        location: null,
        tempFormat: 'celsius',
        extraInfo: { showLocation: true, humidity: false, windSpeed: false },
      },
      { type: 'look', location: 'private', tempFormat: 'look', extraInfo: 'look' },
    ),
    notes: widget({ name: '', text: '' }, { name: 'content', text: 'private' }),
    todo: widget(
      { name: '', items: [], hideCompleted: false },
      { name: 'content', items: 'private', hideCompleted: 'look' },
    ),
    countdown: widget(
      {
        name: '',
        date: '',
        time: '',
        yearly: false,
        style: 'card',
        seconds: false,
        after: 'count',
      },
      {
        name: 'content',
        date: 'content',
        time: 'content',
        yearly: 'content',
        style: 'look',
        seconds: 'look',
        after: 'look',
      },
      { choices: { style: ['card', 'plain'], after: ['count', 'hide'] } },
    ),
    news: widget(
      {
        name: '',
        feeds: [{ url: 'https://feeds.bbci.co.uk/news/rss.xml', title: 'BBC News' }],
        count: 5,
        images: false,
      },
      { name: 'content', feeds: 'content', count: 'look', images: 'look' },
    ),
    refresh: widget({ hover: false, target: 'page' }, { hover: 'look', target: 'look' }),
    maximise: widget({ hover: false }, { hover: 'look' }),
    settingsButton: widget({ hover: false }, { hover: 'look' }),
    embed: {
      defaults: { name: '', url: '', refusedUrl: '', renderAbove: false, elementId: '' },
      sharing: {
        name: 'content',
        url: 'content',
        refusedUrl: 'private',
        renderAbove: 'look',
        elementId: 'look',
      },
    },
    group: {
      defaults: {
        description: '',
        descriptionSide: 'top',
        background: 'glass',
        colour: '#1f2937',
        direction: 'column',
      },
      sharing: {
        description: 'content',
        descriptionSide: 'look',
        background: 'look',
        colour: 'look',
        direction: 'look',
      },
    },
  },
};
