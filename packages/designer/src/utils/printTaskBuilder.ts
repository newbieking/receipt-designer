import type { LayoutItem, PrintSettings } from '../typings';
import { buildTaskOptions, createPrintTask, getLODOP } from '../adapters/clodop';
import { PRINTABLE_MARGIN } from './constants';
import { generatePrintHTML } from './generatePrintHTML';

export function previewPrint(
  layout: LayoutItem[],
  printSettings: PrintSettings
): boolean {
  const LODOP = getLODOP();
  if (!LODOP) {
    return false;
  }

  const contentW = printSettings.paperWidth - PRINTABLE_MARGIN;
  const html = generatePrintHTML(layout, contentW);
  const options = buildTaskOptions(printSettings, html);

  if (!createPrintTask(options)) {
    return false;
  }

  if (printSettings.remotePreview) {
    LODOP.PREVIEW(1);
  } else {
    LODOP.PREVIEW();
  }
  return true;
}

export function directPrint(
  layout: LayoutItem[],
  printSettings: PrintSettings
): boolean {
  const LODOP = getLODOP();
  if (!LODOP) {
    return false;
  }

  const contentW = printSettings.paperWidth - PRINTABLE_MARGIN;
  const html = generatePrintHTML(layout, contentW);
  const options = buildTaskOptions(printSettings, html);

  if (!createPrintTask(options)) {
    return false;
  }

  LODOP.PRINT();
  return true;
}
