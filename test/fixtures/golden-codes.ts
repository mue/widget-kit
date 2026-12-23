import type { Setup } from '../../src/setup';

type Golden = { name: string; code: string; setup: Setup };

export const goldenCodes: Golden[] = [
  {
    name: 'minimal',
    code: '1gxvtBcxuCkBDFaDqiDYB6D4A',
    setup: { v: 1, name: 'Just the time', widgets: [{ type: 'time', place: 'center' }] },
  },
  {
    name: 'classic',
    code: '1gxvtDGzcQzoMxNiAXBJgsYukpELPqCcivlHNhKQUC5SEMlDJAAA',
    setup: {
      v: 1,
      name: 'Classic',
      look: { theme: 'dark', background: { blur: 5 } },
      widgets: [
        { type: 'search', place: ['top-left', 16, 16] },
        { type: 'greeting', place: 'center' },
        { type: 'time', place: 'center', settings: { format: 'twelvehour', seconds: true } },
        { type: 'quote', place: 'center', settings: { zoom: 80 } },
        { type: 'date', place: 'center' },
        { type: 'maximise', place: ['top-right', 67, 16] },
        { type: 'refresh', place: ['top-right', 16, 16] },
      ],
    },
  },
  {
    name: 'studio',
    code: '1lZdLEkAwEESvopwg8QvHcALlE1XWWLq7mYrI5IPY01Ok-036lm73RW7JukHBQR67Y3TMf3D6gcAwCEiBu9RZ5R55da1DOnXIF_xOQiRRRlGvwlM2fKqnfGZ9w8dsEPAsnwspRM8GybMUEvX55_ysNRW8Rz3o7_XLcAAZ6_JBrwjUirbRgukOTlSd6cXUBsFMiWgQI92poF-GqGpUupV9bVlSRw4w9gk',
    setup: {
      v: 1,
      name: 'Quiet studio',
      look: {
        theme: 'light',
        widgetStyle: 'legacy',
        textShadow: 'none',
        widgetFont: { family: 'Quicksand', weight: '600' },
        background: { type: 'photo_pack', brightness: 75, filter: 'grayscale', filterAmount: 60 },
      },
      packs: ['8d3f0a91c2b7', '1f4e77a0be12'],
      widgets: [
        {
          type: 'time',
          place: ['bottom-left', 32, 96],
          settings: { type: 'analogue', zoom: 140, analogue: { round: true } },
        },
        { type: 'date', place: ['bottom-left', 32, 32], settings: { type: 'short' } },
        { type: 'quote', place: ['bottom', 0, 32], width: 480, settings: { authorImage: false } },
        { type: 'settingsButton', place: ['top-right', 16, 16], settings: { hover: true } },
      ],
    },
  },
  {
    name: 'family',
    code: '1gxvtBikhYQUnHq3R0GaUkQk4CSIHPlr1hW40enUGKrbwVxm-pbkKwBJVwSUxBVHdJBFTOwUUZVYmIvSAekJoVWZIfhGwOEWqBEPzknNSFbyAZUYscrrAHnDEpd3YWgA',
    setup: {
      v: 1,
      name: 'Family',
      widgets: [
        {
          type: 'time',
          place: ['left', 24, 0],
          settings: {
            type: 'world',
            name: 'Family',
            cities: [
              { id: 'a', zone: 'Europe/London', name: 'Mum and Dad' },
              { id: 'b', zone: 'Australia/Sydney', name: 'Priya' },
              { id: 'c', zone: 'America/Toronto', name: 'Uncle Jo' },
            ],
          },
        },
        { type: 'time', place: 'center' },
        { type: 'greeting', place: 'center' },
      ],
    },
  },
  {
    name: 'study',
    code: '1gxsdXFKaUqmQnF-UBw5SmDWoZSHusswwzcjS2FwJVDJgsRuWRdFTsZEJOBUjxx9K2ywd2OMAJVnUxhnYqaCCGiPHE8i2rhWJQPVojUlTXUMDkLtRiw3kUoL4IgQYV6SlVmhCNAUmxNhaAA',
    setup: {
      v: 1,
      name: 'Study corner',
      look: { background: { type: 'colour', colour: '#1f2937' } },
      widgets: [
        {
          type: 'group',
          place: ['right', 24, 0],
          settings: { background: 'glass', description: 'Study' },
          items: [
            { type: 'countdown', settings: { name: 'Exams', date: '2027-05-10' } },
            { type: 'todo', width: 320 },
            { type: 'notes', width: 320, height: 240 },
          ],
        },
        { type: 'time', place: 'center', settings: { zoom: 150 } },
      ],
    },
  },
  {
    name: 'links',
    code: '1gxsdDqk8sGhEj3dEuEMzkqkZcibAmtawRhWhJol7ZolHaRJGMyM9sySjNAnUcQQHPVSxM7DAywMGBoZyUEkIktBLz89PzwF3OJH1-br4YWhJAXYhcoA1WJFebn5VJrBlp5dflA6svZBTC2pwosSbkQkQATMnsl8hKQ4YUEBTAA',
    setup: {
      v: 1,
      name: 'Work',
      widgets: [
        { type: 'search', place: 'center', width: 560 },
        {
          type: 'quicklinks',
          place: 'center',
          settings: {
            style: 'card',
            links: [
              { name: 'GitHub', url: 'https://github.com' },
              { name: 'Calendar', url: 'https://calendar.google.com' },
              { name: 'MDN', url: 'https://developer.mozilla.org' },
            ],
          },
        },
        { type: 'time', place: ['top-right', 24, 24], settings: { zoom: 60 } },
      ],
    },
  },
  {
    name: 'news',
    code: '1gxvtm1-UBwxDhYJEYDcKiz2wfI5aOCIXEGbwAsIQFK6E3YCcgDCSLGpYoyk1NLIAJn7kaEfrRSDHK5Y8hxTIEItRDUPvMiGbhp4fsWQ8RPEGKmGQDYa2tS2IMBCP84hrpoNa20B_A6uVdEgvG9hC1wf2PVMr0NrpIRmpCmEgVcD6uRaIAA',
    setup: {
      v: 1,
      name: 'Morning paper',
      look: { theme: 'light', background: { brightness: 60, blur: 10 } },
      widgets: [
        { type: 'time', place: ['top-left', 32, 32] },
        { type: 'date', place: ['top-left', 32, 128], settings: { dayOfWeek: true } },
        { type: 'weather', place: ['top-right', 32, 32], settings: { type: 'expanded' } },
        { type: 'news', place: ['bottom-left', 32, 32], width: 420, settings: { count: 8 } },
        {
          type: 'news',
          place: ['bottom-right', 32, 32],
          settings: {
            images: true,
            feeds: [{ url: 'https://www.theverge.com/rss/index.xml', title: 'The Verge' }],
          },
        },
      ],
    },
  },
  {
    name: 'marketplace',
    code: '1gxsdAiyxwIFJjAW4SjtQwYC1-4g9kWNzJjzbY0llRiZABEz1WEsE02SDlFTDRJMkozRjoHbkhgh6uwOtZVKLnAoI2W8EynbkOSAVlPVTS0GGU-ACE2DQ4XCBuXlikoFhcoqlZSooqpFcgL2lhWIt9vRBamIlNS_E1gIA',
    setup: {
      v: 1,
      name: 'Trader',
      look: { theme: 'dark', background: { type: 'random_gradient' } },
      controls: { photo: ['bottom-right', 16, 16] },
      widgets: [
        {
          type: 'custom',
          place: ['top-left', 24, 24],
          settings: { recipe: '5c0de1a4b2f3', options: { coin: 'bitcoin', currency: 'gbp' } },
        },
        {
          type: 'custom',
          place: ['top-left', 24, 220],
          settings: { recipe: '5c0de1a4b2f3', options: { coin: 'ethereum', currency: 'gbp' } },
        },
        {
          type: 'custom',
          place: ['top-left', 24, 416],
          settings: { recipe: '77ab01cd99ee', options: { from: 'GBP', to: 'EUR' } },
        },
        { type: 'time', place: 'center' },
        { type: 'refresh', place: ['top-right', 16, 16] },
        { type: 'maximise', place: ['top-right', 67, 16] },
      ],
    },
  },
  {
    name: 'countdown',
    code: '1w6qUQOr3yM_JhLRnUVpl5rpGJkq1QOcCAA',
    setup: {
      v: 1,
      widgets: [{ type: 'countdown', settings: { name: 'Holiday', date: '2027-07-24' } }],
    },
  },
  {
    name: 'clock',
    code: '1w6cUOVgxqyrkShS5qqsFOhgA',
    setup: {
      v: 1,
      widgets: [{ type: 'time', settings: { type: 'analogue', analogue: { round: true } } }],
    },
  },
  {
    name: 'notes',
    code: '1w6oUM6MAHQEA',
    setup: { v: 1, widgets: [{ type: 'notes', width: 320 }] },
  },
  {
    name: 'message',
    code: '1w6oUkY6RQxa5ZepSBEwoCsX5uakK5cBAKVKKrQW6EwA',
    setup: { v: 1, widgets: [{ type: 'message', settings: { messages: ['Drink some water'] } }] },
  },
];
