import type {
  ChromeMode,
  DomainAreaId,
  TaskMission,
  UiVariantId,
  WorkItem
} from '../../types/experiment';

export interface AdaptiveUiViewProps {
  uiId: UiVariantId;
  chromeMode: ChromeMode;
  activeDomain: DomainAreaId;
  items: WorkItem[];
  allItems: WorkItem[];
  mission: TaskMission;
  isHit: boolean;
  selectedItem: WorkItem | null;
  errorFeedback: string;
  onSelectDomain: (domain: DomainAreaId) => void;
  onOpenItem: (item: WorkItem, options?: { shortcut?: boolean }) => void;
  onBackToList: () => void;
  onSubmitOption: (item: WorkItem, chosenOption: string) => void;
}
