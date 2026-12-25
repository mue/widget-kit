---
title: Drawing widgets
description: Show a custom widget in Mue's own style.
---

`WidgetView` draws what [`evaluateRecipe`](recipes.md) gives. It fetches nothing and keeps no state.

```tsx
import { evaluateRecipe } from '@mue/widget-kit/recipe';
import { WidgetView } from '@mue/widget-kit/view';

const { card, view } = evaluateRecipe(recipe, { options, data, now, language, timeZone });

return (
  <div className={card === 'glass' ? 'glass p-4' : ''}>{view && <WidgetView view={view} />}</div>
);
```

The card is yours to draw. If it has a title, pass the view through `withoutHeading(view, title)`, so a widget that starts with its own name doesn’t say it twice. When `view` is `null` there is nothing to show, so say why instead.

## Set up

It needs `react` and `lucide-react`. Import the tokens of [@mue/ui](https://github.com/mue/ui) first, then let Tailwind find the classes.

```css
@import 'tailwindcss';
@import '@mue/ui/theme.css';
@import '@mue/widget-kit/theme.css';
```

In Next.js, add `@mue/widget-kit` to `transpilePackages`.

## Colours

Everything starts from the text colour around it, so the same widget works on a card, on frosted glass and as white words on a photo. Set any of these on a parent to change them.

| Variable           | What it colours                                | Without it                  |
| ------------------ | ---------------------------------------------- | --------------------------- |
| `--widget-muted`   | Labels, small links and quiet text             | The text colour, fainter    |
| `--widget-accent`  | Charts and progress bars                       | `--brand`                   |
| `--widget-tint`    | Badges, bars, empty squares and empty pictures | The text colour, very faint |
| `--widget-line`    | Dividers                                       | The text colour, very faint |
| `--widget-good`    | Good news                                      | Green, mixed with the text  |
| `--widget-warning` | Warnings                                       | Amber, mixed with the text  |
| `--widget-bad`     | Bad news                                       | Red, mixed with the text    |

## Pictures and links

Pass `image` or `link` to draw them another way, such as a placeholder until someone asks for the picture. The space for a picture is already held, so an `image` only has to fill it.

```tsx
<WidgetView
  view={view}
  image={({ alt, className }) => <Placeholder label={alt} className={className} />}
/>
```

Without them, pictures fade in and are asked for without saying which page asked. Links open in a new tab.

## Icons

`WidgetIcon` draws any name in `ICON_NAMES`, at the size its `className` gives. Use it for an item's `icon` in a list.

```tsx
import { WidgetIcon } from '@mue/widget-kit/view';

<WidgetIcon name="coins" className="size-5" />;
```
