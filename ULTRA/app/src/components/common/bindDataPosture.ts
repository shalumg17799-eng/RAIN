/**
 * Bind a tenant's posture wording to the shared panel, for a manifest's
 * `pages.dataSourcesPanel` slot (which takes a component, not props):
 *
 *   pages: { dataSourcesPanel: dataPosturePanel(AMISA_DATA_POSTURE) }
 */
import { createElement, type ComponentType } from 'react';
import DataPosturePanel, { type DataPosture } from './DataPosturePanel';

export function dataPosturePanel(posture: DataPosture, backdrop?: ComponentType): ComponentType {
  const Panel = () => createElement(DataPosturePanel, { ...posture, backdrop });
  Panel.displayName = 'DataPosturePanel';
  return Panel;
}
