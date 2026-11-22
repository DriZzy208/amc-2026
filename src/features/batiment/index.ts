// Public surface of the batiment feature. Routes and other features import from here only.
export { buildActionPlan } from './actionPlan';
export { useActionPlan, useActionChecklist, useAddress, useBuilding } from './hooks';
// Short type (Maison, Duplex…), so Mon carnet draws the right kind of building.
export { buildingType } from './buildingType';
export { BuildingScreen } from './screens/BuildingScreen';
// Isometric drawings, so Mon carnet's empty screen shows the same house.
export { StatIllustration } from './components/StatIllustration';
// Risk model shared with the City tab, so a sector reads the same as its buildings.
export { addressLevels, addressScoreWithoutLead } from './addressRisk';
export { scoreLevel } from './buildingScore';
