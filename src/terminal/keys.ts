import type { Config } from "../api";
import { leafIds, MAIN_PANE, type SplitNode } from "./splitLayout";

/**
 * Identidad estable de cada terminal (`/p/atlas/main`, `/p/atlas/split:…`, `/p/atlas/cfg:0:npm run dev`).
 * Por carpeta y no por nombre: renombrar el proyecto no corta su terminal.
 * Con herdr, el proceso de esa terminal vive en herdr con esa etiqueta: al reabrir Jig,
 * la terminal con el mismo key se vuelve a adjuntar. Las tareas (cerrables) no tienen key.
 */
export const terminalKey = (projectPath: string, paneId: string): string => `${projectPath}/${paneId}`;

/** Id de una terminal extra de la config (`extra_panes`). */
export const configExtraId = (index: number, command: string): string => `cfg:${index}:${command}`;

/** Todas las terminales que Jig va a mostrar: las de herdr que no estén acá sobran. */
export function liveTerminalKeys(config: Config, splits: Record<string, SplitNode>): string[] {
  return config.projects.flatMap((p) => [
    terminalKey(p.path, MAIN_PANE),
    ...(splits[p.name] ? leafIds(splits[p.name]).filter((id) => id !== MAIN_PANE) : []).map((id) =>
      terminalKey(p.path, id),
    ),
    ...(p.extra_panes ?? []).map((command, i) => terminalKey(p.path, configExtraId(i, command))),
  ]);
}
