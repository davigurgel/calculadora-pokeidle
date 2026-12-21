import { useLayoutEffect, useRef, useState } from 'react';

// Largura de um elemento, atualizada quando a tela muda: o gráfico desenha na largura que tem, sem esticar o texto.
// Mede já na montagem, antes de desenhar; sem ResizeObserver (testes), fica nessa medida.
export const useElementWidth = <Element extends HTMLElement>(initialWidth: number) => {
  const ref = useRef<Element>(null);
  const [width, setWidth] = useState(initialWidth);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const initial = element.getBoundingClientRect().width;
    if (initial) setWidth(initial);
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver((entries) => {
      const measured = entries[0]?.contentRect.width;
      if (measured) setWidth(measured);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
};
