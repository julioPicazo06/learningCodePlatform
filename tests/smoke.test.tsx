import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { COURSES } from '../src/courses';
import { AppRoutes } from '../src/App';

HTMLCanvasElement.prototype.getContext = (() => null) as never;
Element.prototype.scrollIntoView = (() => undefined) as never;
window.scrollTo = (() => undefined) as never;

describe('render de todas las lecciones', () => {
  for (const c of COURSES) {
    it(`curso ${c.id}: pantallas principales`, () => {
      for (const path of ['/', `/c/${c.id}`, `/c/${c.id}/jefe`, '/perfil']) {
        const { container, unmount } = render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>);
        expect(container.querySelector('main')?.textContent?.length ?? 0).toBeGreaterThan(20);
        unmount();
      }
    });
    for (const w of c.worlds) {
      it(`curso ${c.id} / mundo ${w.id}: lecciones`, () => {
        const wr = render(<MemoryRouter initialEntries={[`/c/${c.id}/w/${w.id}`]}><AppRoutes /></MemoryRouter>);
        expect(wr.container.querySelectorAll('.node').length).toBe(w.lessons.length);
        wr.unmount();
        w.lessons.forEach((l, i) => {
          const { container, unmount } = render(<MemoryRouter initialEntries={[`/c/${c.id}/l/${w.id}/${i}`]}><AppRoutes /></MemoryRouter>);
          expect(container.querySelector('h1')?.textContent).toBe(l.title);
          expect(container.querySelectorAll('.block').length).toBeGreaterThanOrEqual(l.blocks.length - 1);
          const blanks = l.blocks.filter(b => b.t === 'fill').reduce((a, b) => a + ((b as { code: string }).code.match(/\[\[/g)?.length ?? 0), 0);
          expect(container.querySelectorAll('.blank').length).toBe(blanks);
          expect(container.textContent).not.toMatch(/ZZBLANK|⟦/);
          unmount();
        });
      });
    }
  }
});
