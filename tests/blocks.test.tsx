import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BlockView } from '../src/components/blocks/BlockView';
import { CourseContext, LessonContext } from '../src/lib/course-context';
import type { LessonCtx } from '../src/lib/course-context';
import { COURSES } from '../src/courses';
import type { Block } from '../src/types';

HTMLCanvasElement.prototype.getContext = (() => null) as never;
afterEach(cleanup);

/** Renderiza un bloque dentro de una lección falsa y devuelve el espía de `complete`. */
function mount(b: Block, extra?: ReactNode) {
  const complete = vi.fn();
  const course = COURSES[0];
  const ctx = { course, world: course.worlds[0], lesson: course.worlds[0].lessons[0], lessonKey: 'w.l', isDone: () => false, complete } as LessonCtx;
  const view = render(
    <CourseContext.Provider value={course}><LessonContext.Provider value={ctx}><BlockView b={b} i={3} />{extra}</LessonContext.Provider></CourseContext.Provider>,
  );
  return { complete, ...view };
}
const btn = (name: string | RegExp) => screen.getByRole('button', { name });

describe('quiz', () => {
  const b: Block = { t: 'quiz', q: '¿2+2?', opts: ['3', '4', '5'], ans: 1, why: 'aritmética' };
  it('acierto a la primera completa con firstTry=true', () => {
    const { complete } = mount(b);
    fireEvent.click(btn('4'));
    expect(complete).toHaveBeenCalledWith(3, true);
  });
  it('tras fallar, acertar completa con firstTry=false y el fallo no completa', () => {
    const { complete } = mount(b);
    fireEvent.click(btn('3'));
    expect(complete).not.toHaveBeenCalled();
    fireEvent.click(btn('4'));
    expect(complete).toHaveBeenCalledExactlyOnceWith(3, false);
  });
  it('no vuelve a completar tras resolver', () => {
    const { complete } = mount(b);
    fireEvent.click(btn('4')); fireEvent.click(btn('5'));
    expect(complete).toHaveBeenCalledTimes(1);
  });
});

describe('cmp', () => {
  const b: Block = { t: 'cmp', prompt: 'elige', a: 'let a = 1', b: 'var b = 2', ans: 'b', why: 'porque sí' };
  const choose = (code: string) => {
    const col = [...document.querySelectorAll('.cmp > div')].find(d => d.textContent?.includes(code))!;
    fireEvent.click(col.querySelector('button.opt')!);
  };
  it('la opción correcta completa; la incorrecta no', () => {
    const { complete } = mount(b);
    choose('let a = 1');
    expect(complete).not.toHaveBeenCalled();
    choose('var b = 2');
    expect(complete).toHaveBeenCalledWith(3, false);
  });
});

describe('bug', () => {
  const b: Block = { t: 'bug', q: 'dónde', code: 'a\nb\nc\nd', line: [2, 3], why: 'x' };
  const line = (n: number) => document.querySelectorAll('.bugline')[n - 1];
  it('acepta cualquiera de las líneas válidas', () => {
    const { complete } = mount(b);
    fireEvent.click(line(1));
    expect(complete).not.toHaveBeenCalled();
    fireEvent.click(line(3));
    expect(complete).toHaveBeenCalledWith(3, false);
  });
});

describe('fill', () => {
  const b: Block = { t: 'fill', prompt: 'completa', code: 'let [[x]] = [[1]]', extra: ['y', '2'] };
  it('rellenar bien los huecos y comprobar completa', () => {
    const { complete } = mount(b);
    fireEvent.click(btn('x')); fireEvent.click(btn('1'));
    fireEvent.click(btn('Comprobar'));
    expect(complete).toHaveBeenCalledWith(3, true);
  });
  it('un hueco incorrecto no completa y avisa', () => {
    const { complete } = mount(b);
    fireEvent.click(btn('y')); fireEvent.click(btn('1'));
    fireEvent.click(btn('Comprobar'));
    expect(complete).not.toHaveBeenCalled();
    expect(screen.getByText(/no cuadra/i)).toBeTruthy();
  });
  it('con huecos vacíos avisa', () => {
    const { complete } = mount(b);
    fireEvent.click(btn('Comprobar'));
    expect(complete).not.toHaveBeenCalled();
    expect(screen.getByText(/Faltan huecos/i)).toBeTruthy();
  });
});

describe('order', () => {
  const b: Block = { t: 'order', prompt: 'ordena', lines: ['uno', 'dos', 'tres'], code: false };
  it('el orden correcto completa', () => {
    const { complete } = mount(b);
    ['uno', 'dos', 'tres'].forEach(t => fireEvent.click(btn(t)));
    fireEvent.click(btn('Comprobar'));
    expect(complete).toHaveBeenCalledWith(3, true);
  });
  it('un orden incorrecto no completa', () => {
    const { complete } = mount(b);
    ['tres', 'dos', 'uno'].forEach(t => fireEvent.click(btn(t)));
    fireEvent.click(btn('Comprobar'));
    expect(complete).not.toHaveBeenCalled();
  });
});

describe('match', () => {
  const b: Block = { t: 'match', prompt: 'une', pairs: [['A', '1'], ['B', '2']] };
  it('completa al conectar todos los pares', () => {
    const { complete } = mount(b);
    fireEvent.click(btn('A')); fireEvent.click(btn('2'));
    expect(complete).not.toHaveBeenCalled();
    fireEvent.click(btn('A')); fireEvent.click(btn('1'));
    fireEvent.click(btn('B')); fireEvent.click(btn('2'));
    expect(complete).toHaveBeenCalledWith(3, false);
  });
});

describe('sort', () => {
  const b: Block = { t: 'sort', prompt: 'clasifica', buckets: ['Frutas', 'Verduras'], items: [['manzana', 0], ['zanahoria', 1]] };
  const put = (item: string, bucket: string) => { fireEvent.click(btn(item)); fireEvent.click(screen.getByText(bucket).closest('.bucket')!); };
  it('clasificar bien completa', () => {
    const { complete } = mount(b);
    put('manzana', 'Frutas'); put('zanahoria', 'Verduras');
    fireEvent.click(btn('Comprobar'));
    expect(complete).toHaveBeenCalledWith(3, true);
  });
  it('clasificar mal no completa', () => {
    const { complete } = mount(b);
    put('manzana', 'Verduras'); put('zanahoria', 'Frutas');
    fireEvent.click(btn('Comprobar'));
    expect(complete).not.toHaveBeenCalled();
  });
});
