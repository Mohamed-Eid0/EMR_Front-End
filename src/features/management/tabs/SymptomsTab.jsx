import CatalogManager from '../components/CatalogManager';
import {
  useManagementSymptoms,
  useCreateSymptomMgmt,
  useUpdateSymptomMgmt,
  useRemoveSymptomMgmt,
  useSymptomCategoriesMgmt,
  useCreateSymptomCategory,
} from '../hooks';

export default function SymptomsTab() {
  return (
    <CatalogManager
      icon="Stethoscope"
      itemKey="symptom"
      hooks={{
        useItems: useManagementSymptoms,
        useCreateItem: useCreateSymptomMgmt,
        useUpdateItem: useUpdateSymptomMgmt,
        useRemoveItem: useRemoveSymptomMgmt,
        useCategories: useSymptomCategoriesMgmt,
        useCreateCategory: useCreateSymptomCategory,
      }}
    />
  );
}
