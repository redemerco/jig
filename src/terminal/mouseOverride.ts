import type { IDisposable, Terminal } from "@xterm/xterm";

/** Modos de mouse (DECSET) que piden las apps de pantalla completa, como herdr. */
const MOUSE_MODES = new Set([9, 1000, 1001, 1002, 1003, 1005, 1006, 1015, 1016]);
/** Botones de la rueda en el protocolo SGR (1006). */
const WHEEL_UP = 64;
const WHEEL_DOWN = 65;

/** Un paso de rueda en SGR, en la celda (`col`, `row`) contadas desde 1. */
export function wheelSequence(isUp: boolean, col: number, row: number): string {
  return `\x1b[<${isUp ? WHEEL_UP : WHEEL_DOWN};${col};${row}M`;
}

/** `true` si el DECSET/DECRST solo toca modos de mouse (se puede ignorar entero). */
export function isOnlyMouseModes(params: (number | number[])[]): boolean {
  const modes = params.flat();
  return modes.length > 0 && modes.every((m) => MOUSE_MODES.has(m));
}

/**
 * Arrastrar selecciona aunque la app pida el mouse (herdr lo pide siempre): xterm ignora el
 * pedido y solo la rueda se le manda a la app, en SGR, mientras la tenga pedida. Se pierden
 * los clics de la app (en Jig no se usan).
 * ponytail: un DECSET que mezcla mouse con otros modos (`?1049;1000h`) pasa entero y activa
 * la captura; herdr los manda por separado. Partirlo si alguna app los mezcla.
 */
export function keepMouseForSelection(term: Terminal, send: (data: string) => void): IDisposable {
  let wantsMouse = false;
  // Píxeles de rueda acumulados: el trackpad manda muchos eventos chicos.
  let pending = 0;
  const handle = (isOn: boolean) => (params: (number | number[])[]) => {
    if (!isOnlyMouseModes(params)) return false;
    wantsMouse = isOn;
    return true;
  };
  const on = term.parser.registerCsiHandler({ prefix: "?", final: "h" }, handle(true));
  const off = term.parser.registerCsiHandler({ prefix: "?", final: "l" }, handle(false));
  term.attachCustomWheelEventHandler((e) => {
    const screen = term.element?.querySelector(".xterm-screen")?.getBoundingClientRect();
    if (!wantsMouse || !screen) return true;
    const cellWidth = screen.width / term.cols;
    const cellHeight = screen.height / term.rows;
    pending += e.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? e.deltaY : e.deltaY * cellHeight;
    const steps = Math.trunc(pending / cellHeight);
    if (steps === 0) return false;
    pending -= steps * cellHeight;
    const col = Math.min(term.cols, Math.max(1, Math.floor((e.clientX - screen.left) / cellWidth) + 1));
    const row = Math.min(term.rows, Math.max(1, Math.floor((e.clientY - screen.top) / cellHeight) + 1));
    send(wheelSequence(steps < 0, col, row).repeat(Math.abs(steps)));
    return false;
  });
  return {
    dispose: () => {
      on.dispose();
      off.dispose();
    },
  };
}
