import React from 'react';
import { BifocalLensUi } from './BifocalLensUi';
import { CoreNavUis } from './CoreNavUis';
import { DensityPaneUis } from './DensityPaneUis';
import { ExtendedPlatformUis } from './ExtendedPlatformUis';
import { FocusAdaptationUis } from './FocusAdaptationUis';
import { GlassmorphismUi } from './GlassmorphismUi';
import { GuidedSafeUis } from './GuidedSafeUis';
import { ModernParadigmUis } from './ModernParadigmUis';
import { RemixedStudyUis } from './RemixedStudyUis';
import { SpotlightAgentUis } from './SpotlightAgentUis';
import type { AdaptiveUiViewProps } from './types';

export const AdaptiveStageRouter: React.FC<AdaptiveUiViewProps> = props => {
  const { uiId } = props;
  if (uiId === 'u32' || uiId === 'u33' || uiId === 'u34') {
    return <RemixedStudyUis {...props} />;
  }
  if (uiId === 'u25') {
    return <BifocalLensUi {...props} />;
  }
  if (uiId === 'u26') {
    return <GlassmorphismUi {...props} />;
  }
  if (uiId === 'u27' || uiId === 'u28' || uiId === 'u29' || uiId === 'u30' || uiId === 'u31') {
    return <ModernParadigmUis {...props} />;
  }
  if (uiId === 'u00' || uiId === 'u01' || uiId === 'u02' || uiId === 'u03') {
    return <CoreNavUis {...props} />;
  }
  if (uiId === 'u04' || uiId === 'u05' || uiId === 'u06' || uiId === 'u07') {
    return <DensityPaneUis {...props} />;
  }
  if (uiId === 'u08' || uiId === 'u09' || uiId === 'u11' || uiId === 'u24') {
    return <FocusAdaptationUis {...props} />;
  }
  if (uiId === 'u12' || uiId === 'u13' || uiId === 'u15') {
    return <SpotlightAgentUis {...props} />;
  }
  if (uiId === 'u16' || uiId === 'u17' || uiId === 'u19') {
    return <ExtendedPlatformUis {...props} />;
  }
  return <GuidedSafeUis {...props} />;
};
