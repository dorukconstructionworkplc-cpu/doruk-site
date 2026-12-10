# Doruk Construction Work PLC: website brief

Company: Grade 5 general contractor, Addis Ababa (Urael, Humera Plaza).
Audience: NGOs, government offices, private developers.
Stack: plain HTML, CSS, JS. No frameworks, no build step. Hosted on GitHub Pages.

## Design system
- Colors: charcoal #111111, safety yellow #F5B700 (only accent), white alternating sections
- Font: Inter (Google Fonts). Hero h1 72px, letter-spacing -0.03em, line-height 1.05
- Body text muted gray, 16-18px
- Container max-width 1200px, section padding 120px top and bottom
- Cards: 20px radius, 1px border rgba(0,0,0,0.08)
- Sticky nav with backdrop-filter blur(12px), pill buttons
- Scroll reveal: fade in + slide up 24px, 0.6s, IntersectionObserver
- Hover lift: translateY(-2px) on cards and buttons
- Fully responsive, mobile first

## Sections in order
1 Nav, 2 Hero, 3 Stats strip, 4 Services (6 cards), 5 Equipment (3 cards),
6 Projects (3 cards), 7 Contact (info left, form right), 8 Footer

## Rules for Claude
- Work on one section or file at a time
- Return complete files, not fragments, unless I ask for a patch
- Use only facts from content.md. Never invent phone numbers, emails or projects
- Keep the contact form fields: name, phone, email, message
- Images live in assets/, use relative paths, add alt text
